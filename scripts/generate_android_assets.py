#!/usr/bin/env python3
"""Generate Android launcher icons, adaptive icon layers, splash screens, and theme tweaks
from the PRIMUM TRADE logo image with zero external native Node dependencies.
"""
from pathlib import Path
import re
from PIL import Image, ImageDraw

BG_HEX = "#07080D"
BG_RGBA = (7, 8, 13, 255)
BG_RGB = (7, 8, 13)

ROOT = Path(__file__).resolve().parent.parent
LOGO_PATH = ROOT / "src" / "assets" / "images" / "primum_logo_1798449580139.jpg"
RES_DIR = ROOT / "android" / "app" / "src" / "main" / "res"
MANIFEST_PATH = ROOT / "android" / "app" / "src" / "main" / "AndroidManifest.xml"


def make_square_logo(src: Image.Image, size: int, scale: float = 1.0) -> Image.Image:
    """Place the logo centered on a solid matte-black canvas at the requested scale."""
    canvas = Image.new("RGBA", (size, size), BG_RGBA)
    inner = max(1, int(round(size * scale)))
    resized = src.resize((inner, inner), Image.Resampling.LANCZOS)
    offset = ((size - inner) // 2, (size - inner) // 2)
    canvas.paste(resized, offset, resized)
    return canvas


def make_round_icon(src: Image.Image, size: int) -> Image.Image:
    """Supersampled anti-aliased circular launcher icon."""
    ss = 4
    big = size * ss
    base = make_square_logo(src, big, scale=0.92)
    mask = Image.new("L", (big, big), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, big - 1, big - 1), fill=255)
    out = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    out.paste(base, (0, 0), mask)
    return out.resize((size, size), Image.Resampling.LANCZOS)


def make_adaptive_foreground(src: Image.Image, size: int) -> Image.Image:
    """Adaptive foreground with logo sized inside Android's safe zone (68% of 108dp)."""
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    inner = max(1, int(round(size * 0.68)))
    resized = src.resize((inner, inner), Image.Resampling.LANCZOS)
    offset = ((size - inner) // 2, (size - inner) // 2)
    canvas.paste(resized, offset, resized)
    return canvas


def make_splash(src: Image.Image, width: int, height: int) -> Image.Image:
    """Create a matte-black splash screen with the PRIMUM TRADE logo centered cleanly."""
    canvas = Image.new("RGB", (width, height), BG_RGB)
    logo_size = max(1, int(min(width, height) * 0.42))
    resized = src.convert("RGB").resize((logo_size, logo_size), Image.Resampling.LANCZOS)
    canvas.paste(resized, ((width - logo_size) // 2, (height - logo_size) // 2))
    return canvas


def main() -> None:
    if not LOGO_PATH.exists():
        raise FileNotFoundError(f"Logo not found: {LOGO_PATH}")
    if not RES_DIR.exists():
        raise FileNotFoundError(f"Android res directory not found: {RES_DIR}")

    logo = Image.open(LOGO_PATH).convert("RGBA")

    # Standard launcher icon sizes per Android density bucket
    launcher_sizes = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    foreground_sizes = {
        "mipmap-mdpi": 108,
        "mipmap-hdpi": 162,
        "mipmap-xhdpi": 216,
        "mipmap-xxhdpi": 324,
        "mipmap-xxxhdpi": 432,
    }

    for folder, size in launcher_sizes.items():
        d = RES_DIR / folder
        d.mkdir(parents=True, exist_ok=True)
        make_square_logo(logo, size, scale=1.0).save(d / "ic_launcher.png", "PNG")
        make_round_icon(logo, size).save(d / "ic_launcher_round.png", "PNG")

    for folder, size in foreground_sizes.items():
        d = RES_DIR / folder
        d.mkdir(parents=True, exist_ok=True)
        make_adaptive_foreground(logo, size).save(d / "ic_launcher_foreground.png", "PNG")

    # Remove default Capacitor vector foreground/background XMLs so our PNG logo is always used
    for stale in RES_DIR.glob("drawable*/ic_launcher_*.xml"):
        stale.unlink(missing_ok=True)

    # Adaptive icon background color matching logo background exactly
    values_dir = RES_DIR / "values"
    values_dir.mkdir(parents=True, exist_ok=True)
    (values_dir / "ic_launcher_background.xml").write_text(
        f'<?xml version="1.0" encoding="utf-8"?>\n'
        f'<resources>\n'
        f'    <color name="ic_launcher_background">{BG_HEX}</color>\n'
        f'</resources>\n',
        encoding="utf-8",
    )

    # Adaptive icon XML definitions (Android 8+)
    anydpi_dir = RES_DIR / "mipmap-anydpi-v26"
    anydpi_dir.mkdir(parents=True, exist_ok=True)
    adaptive_xml = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
        '    <background android:drawable="@color/ic_launcher_background" />\n'
        '    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n'
        '</adaptive-icon>\n'
    )
    (anydpi_dir / "ic_launcher.xml").write_text(adaptive_xml, encoding="utf-8")
    (anydpi_dir / "ic_launcher_round.xml").write_text(adaptive_xml, encoding="utf-8")

    # Replace every existing splash.png with a branded matte-black PRIMUM TRADE splash
    splash_count = 0
    for splash_path in RES_DIR.glob("drawable*/splash.png"):
        with Image.open(splash_path) as existing:
            w, h = existing.size
        make_splash(logo, w, h).save(splash_path, "PNG")
        splash_count += 1

    # Ensure app name is PRIMUM TRADE in strings.xml
    strings_path = values_dir / "strings.xml"
    if strings_path.exists():
        text = strings_path.read_text(encoding="utf-8")
        text = re.sub(
            r'(<string name="app_name">).*?(</string>)',
            r'\1PRIMUM TRADE\2',
            text,
        )
        text = re.sub(
            r'(<string name="title_activity_main">).*?(</string>)',
            r'\1PRIMUM TRADE\2',
            text,
        )
        strings_path.write_text(text, encoding="utf-8")

    # Match Android status bar and window background to matte black
    styles_path = values_dir / "styles.xml"
    if styles_path.exists():
        styles = styles_path.read_text(encoding="utf-8")
        if "android:statusBarColor" not in styles:
            insertion = (
                f'        <item name="android:windowBackground">@color/ic_launcher_background</item>\n'
                f'        <item name="android:statusBarColor">{BG_HEX}</item>\n'
                f'        <item name="android:navigationBarColor">{BG_HEX}</item>\n'
            )
            styles, count = re.subn(
                r'(<style\s+name="AppTheme"\s+parent="[^"]*">)',
                r"\1\n" + insertion.rstrip("\n"),
                styles,
                count=1,
            )
            if count > 0:
                styles_path.write_text(styles, encoding="utf-8")

    # Ensure INTERNET permission is present in AndroidManifest.xml
    if MANIFEST_PATH.exists():
        manifest = MANIFEST_PATH.read_text(encoding="utf-8")
        if "android.permission.INTERNET" not in manifest:
            manifest = manifest.replace(
                "<application",
                '    <uses-permission android:name="android.permission.INTERNET" />\n\n    <application',
                1,
            )
            MANIFEST_PATH.write_text(manifest, encoding="utf-8")

    print(f"Applied PRIMUM TRADE icons across {len(launcher_sizes)} densities and {splash_count} splash screens.")


if __name__ == "__main__":
    main()
