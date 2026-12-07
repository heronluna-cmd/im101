from pathlib import Path
import re

root = Path(r"C:\Users\My PC\IM101\im101")
words = re.compile(r"\b(?:ang|ng|sa|mga|dili|walay|wala|naa|nimo|imo|imong|ka|kani|kana|mao|pero|kay|ug|para|tanan|tawo|pag|gusto|tugma|totoong|lapat|gilapdon|ra|tungod|unsa|ilisi|lapad|kung|nang|sila|kami|ikaw|malampuson|karon|parehas|kinahanglan|gumagamit|lalabas|may|tapos)\b", re.I)

for base in ("app", "components", "lib"):
    for path in (root / base).rglob("*"):
        if path.suffix not in (".js", ".jsx", "*.css"):
            continue
        if path.suffix not in (".js", ".jsx", ".css"):
            continue
        try:
            lines = path.read_text(encoding="utf-8").splitlines()
        except UnicodeDecodeError:
            continue
        for number, line in enumerate(lines, 1):
            if words.search(line):
                print(f"{path.relative_to(root)}:{number}: {line.strip()}")
