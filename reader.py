"""Decode a tiny example through host-supplied Python, with no third-party packages."""
import json
from pathlib import Path
import sys

source = json.loads(Path(sys.argv[1]).read_text())
if not isinstance(source.get("title"), str) or type(source.get("value")) is not int:
    raise ValueError("Expected a title string and an integer value")
if len(sys.argv) > 2 and sys.argv[2] == "--metadata":
    print(json.dumps(source, indent=2))
else:
    print(json.dumps({
        "width": 1, "height": 1,
        "metadata": {"Title": source["title"], "Value": source["value"]},
        "previewDataUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg=="
    }))
