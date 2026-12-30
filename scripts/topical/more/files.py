"""The PDFs of these sets, by the number that scope.py, drops.py and build.py use."""
import json, os
from urllib.parse import unquote

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = "https://pmt.physicsandmathstutor.com/download/"
PATHS = {int(n): p for n, p in json.load(open(os.path.join(HERE, "files.json"), encoding="utf-8")).items()}
FILES = {n: unquote(p) for n, p in PATHS.items()}

if __name__ == "__main__":
    # One line for each PDF: its number and its address.
    for n, p in PATHS.items():
        print(n, BASE + p)
