"""Compare JUnit results from repeated runs of one revision."""
import json
import sys
from pathlib import Path
from xml.etree import ElementTree


def update_history(report: Path, history: Path) -> list[str]:
    previous = json.loads(history.read_text()) if history.exists() else {}
    changed = []
    for case in ElementTree.parse(report).iter('testcase'):
        if case.find('skipped') is not None:
            continue
        name = f"{case.get('classname')}::{case.get('name')}"
        status = 'failed' if any(case.find(tag) is not None for tag in ('failure', 'error')) else 'passed'
        outcomes = previous.setdefault(name, [])
        outcomes.append(status)
        previous[name] = outcomes[-10:]
        if len(set(previous[name])) > 1:
            changed.append(name)
    history.parent.mkdir(parents=True, exist_ok=True)
    history.write_text(json.dumps(previous, indent=2))
    return changed


if __name__ == '__main__':
    suspects = update_history(Path(sys.argv[1]), Path(sys.argv[2]))
    print('### Backend stability')
    print(f'Tests with different results on this revision: {len(suspects)}')
    for test in sorted(suspects):
        print(f'- `{test}`')
