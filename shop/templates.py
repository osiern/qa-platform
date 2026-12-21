"""Temporary, isolated sets of sample messages for the local training store."""
from io import BytesIO
from uuid import UUID, uuid4
from zipfile import ZipFile
from fastapi import APIRouter, HTTPException, Request, Response
from openpyxl import Workbook, load_workbook
from pydantic import BaseModel, ConfigDict, Field, field_validator
from shop.security import cache

router = APIRouter(prefix='/api/templates')
headers = ['Метка', 'Сообщение']


class Template(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')
    label: str = Field(min_length=1, max_length=32)
    message: str = Field(min_length=1, max_length=64)

    @field_validator('label', 'message')
    @classmethod
    def plain_text(cls, value):
        if value.startswith('=') or any(ord(char) < 32 for char in value):
            raise ValueError('Нужен обычный текст')
        return value


class Library(BaseModel):
    items: list[Template] = Field(min_length=1, max_length=20)

    @field_validator('items')
    @classmethod
    def unique(cls, items):
        if len({item.label.casefold() for item in items}) != len(items):
            raise ValueError('Метки должны быть уникальны')
        return items


def key(uid):
    return f'practice:templates:{uid}'


@router.post('', status_code=201)
def create(library: Library):
    uid = uuid4()
    cache.set(key(uid), library.model_dump_json(), ex=1800)
    return {'id': uid}


@router.get('/{uid}')
def read(uid: UUID) -> Library:
    data = cache.get(key(uid))
    if not data:
        raise HTTPException(404, 'Набор не найден')
    return Library.model_validate_json(data)


@router.put('/{uid}')
def update(uid: UUID, library: Library):
    if not cache.set(key(uid), library.model_dump_json(), ex=1800, xx=True):
        raise HTTPException(404, 'Набор не найден')
    return library


@router.delete('/{uid}', status_code=204)
def remove(uid: UUID):
    cache.delete(key(uid))


@router.post('/xlsx/import')
async def parse_sheet(request: Request) -> Library:
    data = bytearray()
    async for chunk in request.stream():
        data.extend(chunk)
        if len(data) > 256_000:
            raise HTTPException(413, 'Файл больше 256 КБ')
    try:
        with ZipFile(BytesIO(data)) as archive:
            if len(archive.infolist()) > 100 or sum(e.file_size for e in archive.infolist()) > 2_000_000:
                raise ValueError()
        book = load_workbook(BytesIO(data), read_only=True, keep_links=False)
        try:
            if len(book.worksheets) != 1:
                raise ValueError()
            sheet = book.worksheets[0]
            sheet.reset_dimensions()
            rows = sheet.iter_rows(values_only=True)
            columns = list(next(rows))
            if sorted(columns) != sorted(headers):
                raise ValueError()
            items = []
            for index, row in enumerate(rows):
                if index >= 20 or len(row) != 2:
                    raise ValueError()
                values = dict(zip(columns, row))
                items.append(Template(label=values[headers[0]], message=values[headers[1]]))
            return Library(items=items)
        finally:
            book.close()
    except Exception as exc:
        # Невалидные XML, ZIP, типы ячеек и структура книги дают один публичный ответ.
        raise HTTPException(422, 'Проверьте файл XLSX, заголовки и уникальность меток') from exc


@router.post('/xlsx/export')
def export_sheet(library: Library):
    book = Workbook()
    sheet = book.active
    sheet.title = 'Шаблоны'
    sheet.append(headers)
    for item in library.items:
        sheet.append([item.label, item.message])
    data = BytesIO()
    book.save(data)
    return Response(data.getvalue(), media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    headers={'Content-Disposition': 'attachment; filename="templates.xlsx"'})
