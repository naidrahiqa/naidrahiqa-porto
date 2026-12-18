#!/usr/bin/env python3
"""Build the Naidrahiqa UI v2 concept board in native FigCraft format."""

import json
import subprocess
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "design"
WORK_DIR = Path("/tmp/opencode/figcraft_v2")

PAPER = "#FBFBF9"
WHITE = "#FFFFFF"
SURFACE = "#FFFFFF"
SUNKEN = "#F4F4F2"
BORDER = "#E7E6E1"
BORDER_SOFT = "#EFEEE9"
INK = "#141416"
MUTED = "#67676E"
ACCENT = "#E11D48"
ACCENT_SOFT = "#FFF1F3"
DARK = "#0B0B0C"
DARK_SURFACE = "#131315"
OFFWHITE = "#F4F4F5"
MUTED_DARK = "#A1A1AA"
GHOST = "#D3D2CC"

SANS = "Inter"
MONO = "JetBrainsMono Nerd Font"


def rgba(hex_color, alpha=1.0):
    h = hex_color.lstrip("#")
    return {
        "r": int(h[0:2], 16) / 255.0,
        "g": int(h[2:4], 16) / 255.0,
        "b": int(h[4:6], 16) / 255.0,
        "a": float(alpha),
    }


def solid_fill(hex_color, alpha=1.0):
    return [
        {
            "type": "solid",
            "color": rgba(hex_color, alpha),
            "opacity": 1.0,
            "visible": True,
            "blend": "normal",
        }
    ]


def stroke_def(hex_color, weight=1.0, alpha=1.0):
    return {
        "strokes": [
            {
                "type": "solid",
                "color": rgba(hex_color, alpha),
                "opacity": 1.0,
                "visible": True,
                "blend": "normal",
            }
        ],
        "stroke": {
            "align": "inside",
            "cap_end": "none",
            "cap_start": "none",
            "dashes": [],
            "join": "miter",
            "miter_limit": 4.0,
            "sides": None,
            "weight": float(weight),
        },
    }


def est_w(text, size, ls=0.0, mono=False):
    factor = 0.6 if mono else 0.53
    longest = max((len(line) for line in text.split("\n")), default=0)
    return longest * size * (factor + ls / 100.0)


class Board:
    def __init__(self, name="Naidrahiqa UI v2", page_bg="#ECEBE7"):
        self.next_id = 2
        self.nodes = {}
        self.abs = {1: (0.0, 0.0)}
        self.add(
            {
                "id": 1,
                "name": name,
                "type": "page",
                "height": 0.0,
                "width": 0.0,
                "children": [],
                "background": rgba(page_bg),
                "flows": [],
                "prototype": {
                    "background": rgba("#141416"),
                    "device": "None",
                    "rotation": "portrait",
                },
            }
        )

    def add(self, node):
        self.nodes[str(node["id"])] = node
        return node["id"]

    def attach(self, parent_id, nid):
        self.nodes[str(parent_id)]["children"].append(nid)

    def rel(self, parent, x, y):
        px, py = self.abs[parent]
        return [1.0, 0.0, 0.0, 1.0, float(x - px), float(y - py)]

    def frame(
        self,
        name,
        parent,
        x,
        y,
        w,
        h,
        bg=None,
        bg_alpha=1.0,
        stroke=None,
        stroke_w=1.0,
        stroke_alpha=1.0,
        radius=0.0,
        corners=None,
        clip=False,
        opacity=1.0,
    ):
        nid = self.next_id
        self.next_id += 1
        node = {
            "id": nid,
            "name": name,
            "type": "frame",
            "parent": parent,
            "children": [],
            "width": float(w),
            "height": float(h),
            "clip": bool(clip),
            "transform": self.rel(parent, x, y),
            "fills": solid_fill(bg, bg_alpha) if bg else [],
        }
        if opacity != 1.0:
            node["opacity"] = float(opacity)
        if stroke:
            s = stroke_def(stroke, stroke_w, stroke_alpha)
            node["strokes"] = s["strokes"]
            node["stroke"] = s["stroke"]
        if corners:
            node["corners"] = {
                "radii": [float(c) for c in corners],
                "smoothing": 0.6,
            }
        elif radius > 0:
            node["corners"] = {"radii": [float(radius)] * 4, "smoothing": 0.6}
        self.add(node)
        self.attach(parent, nid)
        self.abs[nid] = (float(x), float(y))
        return nid

    def text(
        self,
        parent,
        x,
        y,
        text,
        size=14,
        style="Regular",
        color=INK,
        family=SANS,
        line_height=None,
        ls=0.0,
        width=None,
        alpha=1.0,
    ):
        lh = float(line_height or size * 1.35)
        lines = text.count("\n") + 1
        w = float(width) if width else max(12.0, est_w(text, size, ls, family != SANS) + 10)
        h = lh * lines
        nid = self.next_id
        self.next_id += 1
        node = {
            "id": nid,
            "name": (text[:36].replace("\n", " ") or "Text"),
            "type": "text",
            "characters": text,
            "parent": parent,
            "width": float(width) if width else w,
            "height": float(h),
            "blend": "normal",
            "fills": solid_fill(color, alpha),
            "transform": self.rel(parent, x, y),
            "style": {
                "font_family": family,
                "font_style": style,
                "font_size": float(size),
                "line_height": {"unit": "pixels", "value": lh},
                "letter_spacing": {"unit": "percent", "value": float(ls)},
                "case": "original",
                "decoration": "none",
                "fills": None,
                "link": None,
                "style_id": None,
            },
            "styles": {
                "effect": None,
                "fill": None,
                "grid": None,
                "stroke": None,
                "text": None,
            },
        }
        self.add(node)
        self.attach(parent, nid)
        self.abs[nid] = (float(x), float(y))
        return nid

    def wrap(
        self,
        parent,
        x,
        y,
        text,
        width,
        size=14,
        color=MUTED,
        line_height=None,
        style="Regular",
        family=SANS,
        ls=0.0,
        max_lines=None,
    ):
        lh = line_height or size * 1.6
        chars = max(10, int(width / (size * (0.53 if family == SANS else 0.6))))
        lines = []
        for para in text.split("\n"):
            lines.extend(
                textwrap.wrap(
                    para, chars, break_long_words=False, break_on_hyphens=False
                )
                or [""]
            )
        if max_lines and len(lines) > max_lines:
            lines = lines[:max_lines]
            lines[-1] = lines[-1].rstrip(" ,.;:") + "…"
        return self.text(
            parent,
            x,
            y,
            "\n".join(lines),
            size=size,
            color=color,
            line_height=lh,
            style=style,
            family=family,
            ls=ls,
            width=width,
        )

    def right_text(self, parent, right_x, y, text, size=12, **kw):
        mono = kw.get("family", SANS) != SANS
        ls = kw.get("ls", 0.0)
        x = right_x - est_w(text, size, ls, mono)
        return self.text(parent, x, y, text, size=size, **kw)

    def center_text(self, parent, cx, y, text, size=12, style="Regular", color=INK, **kw):
        mono = kw.get("family", SANS) != SANS
        ls = kw.get("ls", 0.0)
        x = cx - est_w(text, size, ls, mono) / 2
        return self.text(parent, x, y, text, size=size, style=style, color=color, **kw)

    def line(self, parent, x, y, w, h=1, color=BORDER, alpha=1.0):
        return self.frame(f"Line", parent, x, y, w, h, bg=color, bg_alpha=alpha)

    def circle(self, parent, x, y, d, color, alpha=1.0):
        return self.frame("Dot", parent, x, y, d, d, bg=color, bg_alpha=alpha, radius=d / 2)

    def move_frame(self, fid, ox, oy):
        self.nodes[str(fid)]["transform"] = [1.0, 0.0, 0.0, 1.0, float(ox), float(oy)]
        self.abs[fid] = (float(ox), float(oy))


# ---------- reusable pieces ----------


def nav_bar(b, f, active=""):
    b.text(f, 208, 22, "naidrahiqa", 16, "Bold", INK, ls=-2)
    pill = b.frame("Nav", f, 464, 13, 512, 38, bg=SURFACE, stroke=BORDER, radius=19)
    links = [
        ("About", 494),
        ("Projects", 584),
        ("Journal", 676),
        ("Achievements", 768),
        ("Contact", 886),
    ]
    if active:
        # width by label
        for label, x in links:
            if label == active:
                w = est_w(label, 13, 0) + 26
                b.frame(f"Active {label}", f, x - 13, 18, w, 28, bg=INK, radius=14)
                b.text(f, x, 23, label, 13, "Medium", OFFWHITE)
            else:
                b.text(f, x, 23, label, 13, "Medium", MUTED)
    else:
        for label, x in links:
            b.text(f, x, 23, label, 13, "Medium", MUTED)
    th = b.frame("Theme", f, 1194, 14, 36, 36, bg=SURFACE, stroke=BORDER, radius=18)
    b.frame("Theme icon", f, 1206, 26, 12, 12, bg=SURFACE, stroke=MUTED, radius=6, stroke_w=1.2)


def section_heading(b, f, y, title, action=None, x=208, w=1024, size=30):
    b.text(f, x, y, title, size, "Bold", INK, ls=-2.5, line_height=size * 1.15)
    if action:
        b.right_text(f, x + w, y + (size * 1.15 - 13) / 2 + 1, action, 12, color=MUTED, style="Medium")
    b.line(f, x, y + size * 1.15 + 10, w)


def mono_label(b, f, x, y, text, color=MUTED, ls=10, size=9.5):
    b.text(f, x, y, text, size, "Medium", color, family=MONO, ls=ls, line_height=size * 1.4)


def button(b, f, x, y, w, h, label, primary=True, size=13.5):
    if primary:
        b.frame("Button", f, x, y, w, h, bg=INK, radius=h / 2)
        b.center_text(f, x + w / 2, y + (h - size * 1.4) / 2, label, size, color=OFFWHITE, style="SemiBold", line_height=size * 1.4)
    else:
        b.frame("Button", f, x, y, w, h, bg=SURFACE, stroke=BORDER, radius=h / 2)
        b.center_text(f, x + w / 2, y + (h - size * 1.4) / 2, label, size, color=INK, style="SemiBold", line_height=size * 1.4)


def pill(b, f, x, y, label, count=None, active=False, h=30, size=11.5):
    tw = est_w(label, size)
    cw = est_w(str(count), 10, mono=True) if count is not None else 0
    w = 28 + tw + (8 + cw if count is not None else 0)
    b.frame("Pill", f, x, y, w, h, bg=INK if active else SURFACE, stroke=None if active else BORDER, radius=h / 2)
    b.text(f, x + 14, y + (h - size * 1.4) / 2, label, size, "Medium", OFFWHITE if active else MUTED, line_height=size * 1.4)
    if count is not None:
        b.text(f, x + 14 + tw + 8, y + (h - 10 * 1.4) / 2, str(count), 10, "Regular", OFFWHITE if active else MUTED, family=MONO, line_height=14, alpha=0.75)
    return w


def pill_row(b, f, x, y, items, gap=8, h=30):
    cx = x
    for item in items:
        label, count, active = item
        cx += pill(b, f, cx, y, label, count, active, h=h) + gap
    return cx


def lang_bar(b, f, x, y, w, segments):
    """segments: list of (fraction, color)"""
    b.frame("Language bar", f, x, y, w, 6, bg=SUNKEN, radius=3)
    cx = x
    for frac, color in segments:
        sw = max(2.0, w * frac)
        b.frame("Lang", f, cx, y, sw, 6, bg=color, radius=3)
        cx += sw


def repo_card(b, f, x, y, w, h, name, provider, desc, bar_segments, meta):
    b.frame(f"Repo {name}", f, x, y, w, h, bg=SURFACE, stroke=BORDER, radius=16)
    b.text(f, x + 20, y + 18, name, 12.5, "SemiBold", INK, family=MONO, ls=-1)
    b.right_text(f, x + w - 20, y + 20, provider, 9, color=MUTED, family=MONO, ls=8, style="Medium")
    b.wrap(f, x + 20, y + 44, desc, w - 40, size=12, color=MUTED, line_height=19, max_lines=2)
    lang_bar(b, f, x + 20, y + 92, w - 40, bar_segments)
    b.text(f, x + 20, y + 110, meta, 10, "Regular", MUTED, family=MONO, line_height=14)
    b.text(f, x + 20, y + h - 32, "View project →", 11.5, "SemiBold", INK, line_height=16)


def repo_card_compact(b, f, x, y, w, h, name, provider, desc, bar_segments, meta):
    b.frame(f"Repo {name}", f, x, y, w, h, bg=SURFACE, stroke=BORDER, radius=16)
    b.text(f, x + 20, y + 18, name, 12.5, "SemiBold", INK, family=MONO, ls=-1)
    b.right_text(f, x + w - 20, y + 20, provider, 9, color=MUTED, family=MONO, ls=8, style="Medium")
    b.wrap(f, x + 20, y + 44, desc, w - 40, size=12, color=MUTED, line_height=19, max_lines=2)
    lang_bar(b, f, x + 20, y + 88, w - 40, bar_segments)
    b.text(f, x + 20, y + 104, meta, 10, "Regular", MUTED, family=MONO, line_height=14)
    b.text(f, x + 20, y + h - 30, "View project →", 11.5, "SemiBold", INK, line_height=16)


def stack_item(b, f, x, y, letter, name, desc):
    b.frame(f"Icon {letter}", f, x, y, 20, 20, bg=SUNKEN, stroke=BORDER, radius=6)
    b.center_text(f, x + 10, y + 4, letter, 9, "SemiBold", MUTED, family=MONO)
    b.text(f, x + 32, y - 2, name, 14, "SemiBold", INK, line_height=18)
    b.text(f, x + 32, y + 18, desc, 12, "Regular", MUTED, line_height=16)


def osint_cover(b, f, x, y, w, h, compact=False):
    cover = b.frame("OSINT cover", f, x, y, w, h, bg="#0B1424", clip=True, corners=[16, 0, 0, 16] if not compact else [16, 16, 0, 0])
    b.circle(cover, x + w * 0.56, y - 30, 220 if not compact else 140, "#1D4ED8", 0.35)
    b.circle(cover, x + w * 0.72, y + h * 0.42, 150 if not compact else 100, "#0E7490", 0.3)
    # small pill
    b.frame("Tag", cover, x + 28, y + 28, 132, 20, bg="#0EA5E9", radius=4)
    b.center_text(cover, x + 28 + 66, y + 32, "KEAMANAN JARINGAN", 7.5, "SemiBold", WHITE, family=MONO, ls=4)
    if compact:
        b.text(cover, x + 28, y + h - 104, "OSINT", 36, "Bold", "#FACC15", line_height=38, ls=-2)
        b.text(cover, x + 28, y + h - 64, "MALWARE PHISHING", 20, "Bold", OFFWHITE, line_height=24, ls=-1)
    else:
        b.text(cover, x + 30, y + 86, "OSINT", 58, "Bold", "#FACC15", line_height=58, ls=-3)
        b.text(cover, x + 30, y + 144, "MALWARE PHISHING", 34, "Bold", OFFWHITE, line_height=38, ls=-1.5)
        b.text(cover, x + 30, y + h - 34, "Faqih Ardian Syah · XII TKJ 2", 10, "Regular", MUTED_DARK, family=MONO, line_height=14)
        b.circle(cover, x + w - 130, y + 70, 96, "#0E7490", 0.35)
        b.frame("Shield", cover, x + w - 118, y + 82, 72, 72, bg="#0B1424", stroke="#38BDF8", radius=20, stroke_w=2)
        b.center_text(cover, x + w - 82, y + 96, "SMK", 12, "Bold", "#38BDF8")
        b.center_text(cover, x + w - 82, y + 114, "34", 16, "Bold", OFFWHITE)
    return cover


def network_visual(b, f, x, y, w, h, variant=1):
    v = b.frame("Visual", f, x, y, w, h, bg=SUNKEN, clip=True, corners=[16, 16, 0, 0])
    if variant == 1:
        boxes = [
            (x + 36, y + 22, 72, 34, "#BBF7D0", "#16A34A"),
            (x + 168, y + 50, 78, 34, "#A7F3D0", "#059669"),
            (x + 310, y + 22, 72, 34, "#BFDBFE", "#2563EB"),
            (x + 396, y + 58, 66, 30, "#D9F99D", "#65A30D"),
        ]
    else:
        boxes = [
            (x + 30, y + 22, 70, 34, "#A5F3FC", "#0891B2"),
            (x + 150, y + 56, 78, 34, "#BBF7D0", "#16A34A"),
            (x + 278, y + 24, 76, 34, "#BFDBFE", "#2563EB"),
            (x + 410, y + 60, 62, 28, "#FED7AA", "#EA580C"),
        ]
    for i, (bx, by, bw, bh, bg, st) in enumerate(boxes):
        b.line(v, x + 26, by + bh / 2, w - 52, 1, color=BORDER)
    for bx, by, bw, bh, bg, st in boxes:
        b.frame("Node", v, bx, by, bw, bh, bg=bg, stroke=st, radius=8)
        b.center_text(v, bx + bw / 2, by + 9, "TKJ", 9, "SemiBold", st, family=MONO)


def cert_visual(b, f, x, y, w, h, tone="blue"):
    bg = "#EAF2FF" if tone == "blue" else "#F5F0FF"
    ink = "#1E3A8A" if tone == "blue" else "#4C1D95"
    accent = "#2563EB" if tone == "blue" else "#7C3AED"
    v = b.frame("Certificate visual", f, x, y, w, h, bg=bg, clip=True, corners=[16, 16, 0, 0])
    b.line(v, x + w * 0.18, y + 12, w * 0.64, 1, color=accent, alpha=0.35)
    b.center_text(v, x + w / 2, y + 22, "SERTIFIKAT PENGHARGAAN", 9.5, "Bold", ink, ls=6)
    b.center_text(v, x + w / 2, y + 44, "Faqih Ardian Syah", 18, "Bold", accent, ls=-2)
    b.line(v, x + w * 0.22, y + 74, w * 0.56, 1, color=accent, alpha=0.3)
    b.center_text(v, x + w / 2, y + 84, "PESERTA · KATEGORI NETWORKING", 8, "Medium", ink, family=MONO, ls=5)
    b.circle(v, x + 26, y + 30, 36, accent, 0.14)
    b.circle(v, x + w - 62, y + 30, 36, accent, 0.14)
    return v


def photo_thumb(b, f, x, y, w, h, kind):
    v = b.frame("Photo", f, x, y, w, h, bg="#0F172A" if kind == "map" else "#3B2D26", radius=12, clip=True)
    if kind == "map":
        b.circle(v, x + 20, y + 20, 54, "#1D4ED8", 0.35)
        b.circle(v, x + 104, y + 34, 40, "#10B981", 0.35)
        b.frame("Map screen", v, x + 22, y + 22, w - 44, h - 44, bg="#0B1220", stroke="#334155", radius=6)
        b.text(v, x + 32, y + 30, "Google Earth", 7.5, "Medium", "#93C5FD", family=MONO, ls=2)
        for i in range(6):
            b.circle(v, x + 36 + (i * 19) % (w - 74), y + 46 + (i * 11) % (h - 64), 4, "#F87171" if i % 2 else "#34D399")
    elif kind == "building":
        b.frame("Wall", v, x + 12, y + 12, w - 24, h - 24, bg="#C2410C", radius=6, bg_alpha=0.35)
        b.frame("Gate", v, x + w / 2 - 30, y + 26, 60, h - 38, bg="#7C2D12", radius=4, bg_alpha=0.6)
        b.frame("Sign", v, x + w / 2 - 34, y + 20, 68, 12, bg="#FDE68A", radius=2, bg_alpha=0.85)
        b.circle(v, x + 24, y + h - 36, 18, "#F97316", 0.4)
        b.circle(v, x + w - 42, y + h - 36, 18, "#F97316", 0.4)
    else:
        b.frame("Room", v, x + 12, y + 14, w - 24, h - 28, bg="#A16207", bg_alpha=0.32, radius=6)
        b.frame("Door", v, x + w - 66, y + 20, 34, h - 34, bg="#713F12", radius=3, bg_alpha=0.7)
        for i in range(3):
            b.circle(v, x + 34 + i * 26, y + 40, 18, "#FDE68A", 0.5)
            b.frame("Body", v, x + 26 + i * 26, y + 58, 26, 22 if i % 2 else 26, bg="#334155", radius=9, bg_alpha=0.9)
    return v


# ---------- frames ----------


def build_home(b):
    f = b.frame("01 - Homepage Desktop", 1, 0, 0, 1440, 3620, bg=PAPER, clip=True)
    # ambient wash
    b.circle(f, -220, -260, 720, ACCENT, 0.06)
    b.circle(f, 1030, -320, 620, INK, 0.025)
    nav_bar(b, f)

    # HERO
    b.text(f, 208, 150, "FAQIH ARDIAN\nSYAH", 74, "Bold", INK, line_height=68, ls=-4.5)
    button(b, f, 208, 350, 166, 46, "Explore work →", True, 14)
    button(b, f, 386, 350, 146, 46, "Get in touch", False, 14)
    stats = [("50", "REPOSITORIES", 160), ("31", "SCHOOL PROJECTS", 222), ("15", "CERTIFICATES", 284)]
    for i, (num, label, y) in enumerate(stats):
        if i > 0:
            b.line(f, 972, y - 12, 260)
        b.text(f, 972, y, num, 38, "Bold", INK, line_height=42, ls=-2)
        b.right_text(f, 1232, y + 14, label, 9, color=MUTED, family=MONO, ls=11, style="Medium")
    b.line(f, 208, 452, 1024)
    b.line(f, 208, 520, 1024)
    specs = [
        ("BASED IN", "Jepara, Indonesia"),
        ("FOCUS", "Kernel, IoT, security"),
        ("STACK", "C, Linux, TypeScript"),
        ("STATUS", "Open to collaborate"),
    ]
    for i, (k, v) in enumerate(specs):
        x = 208 + i * 256
        mono_label(b, f, x, 470, k)
        b.text(f, x, 488, v, 13, "SemiBold", INK, line_height=17)

    # ABOUT
    section_heading(b, f, 620, "About")
    b.wrap(
        f,
        208,
        692,
        "Hi, I'm Faqih Ardian Syah (just 'Faqih' is fine!). I'm a Network & Computer Engineering (TKJ) student from Jepara, Indonesia, with a deep fascination for low-level systems, networking, and cybersecurity. My daily routine revolves around building functional systems, breaking things to see how they tick, and documenting the journey.",
        780,
        size=16,
        color=MUTED,
        line_height=28,
    )
    b.line(f, 208, 832, 488)
    b.line(f, 744, 832, 488)
    b.text(f, 208, 848, "Current Focus", 15, "SemiBold", INK, line_height=19)
    b.wrap(f, 208, 876, "Right now, I'm deep into custom kernel development for the Redmi 10 2022 (selene).", 470, size=14, color=MUTED, line_height=23)
    b.text(f, 744, 848, "What's Next?", 15, "SemiBold", INK, line_height=19)
    b.wrap(f, 744, 876, "I'm always open to collaborating on challenging projects, exchanging insights with fellow developers, and building tools that genuinely solve problems.", 470, size=14, color=MUTED, line_height=23)

    # STACK
    section_heading(b, f, 1010, "Stack")
    tech = [
        ("C", "C", "Kernel & system dev"),
        ("L", "Linux", "Daily driver & kernel"),
        ("S", "Shell", "Bash & POSIX scripting"),
        ("P", "Python", "Tooling & exploit dev"),
        ("T", "TypeScript", "Modern fullstack"),
        ("N", "Next.js", "App router & SSR"),
        ("G", "Go", "Daemons & network tools"),
        ("K", "Kotlin", "Android tinkering"),
        ("S", "Supabase", "Postgres & secure auth"),
        ("T", "Tailwind CSS", "Interface styling"),
        ("G", "Git", "Workflow control"),
        ("H", "Hyprland", "Wayland desktop rice"),
    ]
    for i, (letter, name, desc) in enumerate(tech):
        x = 208 + (i % 4) * 256
        y = 1086 + (i // 4) * 66
        stack_item(b, f, x, y, letter, name, desc)

    # SELECTED WORK
    section_heading(b, f, 1330, "Selected work", "All projects →")
    card = b.frame("Featured project", f, 208, 1404, 1024, 300, bg=SURFACE, stroke=BORDER, radius=16, clip=True)
    osint_cover(b, card, 208, 1404, 560, 300)
    mono_label(b, card, 792, 1432, "KEAMANAN JARINGAN")
    b.wrap(card, 792, 1458, "Investigasi OSINT &\nAnalisis Ancaman\nPhishing", 390, size=24, color=INK, line_height=30, style="Bold")
    b.wrap(card, 792, 1564, "Praktik investigasi sumber terbuka (OSINT) untuk mendeteksi domain tiruan, analisis header email palsu, dan mitigasi phishing.", 390, size=14, color=MUTED, line_height=23)
    b.text(card, 792, 1648, "Open project →", 12, "SemiBold", INK, line_height=16)
    # two cards
    for idx, (cx, title, subject) in enumerate(
        [
            (208, "Perancangan Topologi Jaringan B", "ADMINISTRASI SISTEM JARINGAN"),
            (732, "Junior Network Administrator (JNA)", "ADMINISTRASI SISTEM JARINGAN"),
        ]
    ):
        c = b.frame(f"Project {idx+1}", f, cx, 1720, 500, 232, bg=SURFACE, stroke=BORDER, radius=16, clip=True)
        network_visual(b, c, cx, 1720, 500, 114, 1 if idx == 0 else 2)
        mono_label(b, c, cx + 20, 1842, subject, size=9)
        b.text(c, cx + 20, 1858, title, 15, "SemiBold", INK, line_height=19)
        b.wrap(c, cx + 20, 1882, "Implementasi arsitektur jaringan B dengan segmentasi multi-VLAN, redundant link, dan analisis bandwidth." if idx == 0 else "Simulasi arsitektur jaringan skala enterprise menggunakan Cisco Packet Tracer mencakup routing, switching, dan layanan server.", 460, size=12, color=MUTED, line_height=17)
        b.text(c, cx + 20, 1926, "Open project →", 11, "SemiBold", INK, line_height=14)

    # LATEST REPOSITORIES
    section_heading(b, f, 2006, "Latest repositories", "All repositories →")
    b.text(f, 208, 2074, "Recently updated open-source work, synced from GitHub and GitLab.", 14, "Regular", MUTED, line_height=22)
    repos = [
        ("reboisasi", "GITHUB", "Environmental conservation web application for tracking reforestation campaigns, tree planting, and growth reports.", [(0.78, "#EAB308"), (0.22, "#65A30D")], "● JavaScript   ☆ 0   ⑂ 0"),
        ("EsTehAnget-Release", "GITHUB", "EsTehAnget Kernel releases for Xiaomi Redmi 10 2022 (selene) - MT6768 with build notes and release assets.", [(0.92, "#65A30D"), (0.08, "#57534E")], "● Shell   ☆ 0   ⑂ 1"),
        ("kernel-modules-6-6", "GITLAB", "Kernel modules and helper scripts for the MT6768 6.6 common tree and Android builds.", [(1.0, "#57534E")], "● C   ☆ 0   ⑂ 1"),
    ]
    for i, (name, provider, desc, segs, meta) in enumerate(repos):
        repo_card(b, f, 208 + i * 349, 2116, 326, 190, name, provider, desc, segs, meta)

    # FIELD NOTES
    section_heading(b, f, 2402, "Field notes", "All journal →")
    b.wrap(f, 208, 2468, "Weekly notes from the PKL internship: installation work, network surveys, and what the field actually looks like day to day.", 640, size=14, color=MUTED, line_height=22)
    notes = [
        ("MINGGU 3 · 14 - 18 DESEMBER", "Crosscheck SN, Perbaikan Videotron, dan Jalur ODP", "Minggu ketiga diisi perawatan perangkat dan pekerjaan lapangan: crosscheck serial number, perbaikan kabel RJ45 videotron GIK, sampai menentukan titik tiang, panjang jalur, dan jumlah ODP.", "map"),
        ("MINGGU 2 · 7 - 12 DESEMBER", "Report Bandwidth, Captive Portal, dan Taman Bhinneka", "Minggu kedua diisi pekerjaan kantor dan lapangan: rekap bandwidth, crosscheck serial number, captive portal Ruijie, titik homepass, sampai opening Taman Bhinneka.", "building"),
        ("MINGGU 1 · 1 - 4 DESEMBER", "Orientasi Kerja dan Survei Jaringan", "Minggu pertama dipakai untuk orientasi kerja, mempelajari topologi jaringan kantor, survei tiang di lapangan, dan mengukur jalur kabel lewat Google Earth.", "room"),
    ]
    for i, (week, title, desc, kind) in enumerate(notes):
        y = 2540 + i * 108
        b.line(f, 208, y, 1024)
        mono_label(b, f, 208, y + 12, week, size=9.5)
        b.text(f, 208, y + 32, title, 18, "Bold", INK, line_height=22, ls=-1)
        b.wrap(f, 208, y + 60, desc, 720, size=12.5, color=MUTED, line_height=19)
        photo_thumb(b, f, 1052, y + 12, 180, 82, kind)
    b.line(f, 208, 2864, 1024)

    # ACHIEVEMENTS
    section_heading(b, f, 2942, "Achievements", "View all →")
    achieve = [
        (208, "blue", "Competition", "2026", "2nd Place - LKS Kabupaten Jepara 2026", "Lomba Kompetensi Siswa (LKS) Jepara - IT Network System Administration"),
        (732, "violet", "Competition", "2026", "IONIC 2026 - Peserta Kategori Networking", "IoT and Networking Competition (IONIC) 2026 - PENS Surabaya"),
    ]
    for cx, tone, cat, year, title, event in achieve:
        c = b.frame("Achievement", f, cx, 3018, 500, 232, bg=SURFACE, stroke=BORDER, radius=16, clip=True)
        cert_visual(b, c, cx, 3018, 500, 118, tone)
        b.text(c, cx + 20, 3150, cat, 11, "Medium", MUTED, line_height=14)
        b.right_text(c, cx + 480, 3150, year, 11, color=MUTED, family=MONO, line_height=14)
        b.text(c, cx + 20, 3172, title, 15, "SemiBold", INK, line_height=19)
        b.text(c, cx + 20, 3196, event, 12, "Regular", MUTED, line_height=16)
        b.text(c, cx + 20, 3220, "↗ View certificate", 11.5, "SemiBold", INK, line_height=15)

    # CTA
    cta = b.frame("CTA", f, 208, 3320, 1024, 230, bg=INK, radius=24)
    b.text(cta, 252, 3360, "LET'S BUILD\nSOMETHING\nTHAT LASTS", 33, "Bold", OFFWHITE, line_height=35, ls=-2)
    b.wrap(cta, 760, 3362, "Interested in systems programming, IoT telemetry, or cybersecurity? The inbox is always open for ideas and collaborations.", 390, size=14, color="#C7C7CE", line_height=23)
    button(b, cta, 760, 3464, 164, 44, "Get in touch →", True, 13.5)
    b.text(cta, 952, 3478, "GitHub ↗", 13, "Medium", "#E4E4E7", line_height=18)
    return f


def build_projects(b):
    f = b.frame("02 - Projects Hub Desktop", 1, 0, 0, 1440, 2300, bg=PAPER, clip=True)
    b.circle(f, -220, -260, 720, ACCENT, 0.06)
    nav_bar(b, f, active="Projects")

    b.text(f, 208, 132, "Work & repositories", 56, "Bold", INK, line_height=62, ls=-3.5)
    b.wrap(f, 208, 210, "School showcases organized by class and subject, the weekly PKL field journal, and personal builds in Linux kernels, IoT sensor networks, and CTF utilities.", 610, size=15, color=MUTED, line_height=24)
    b.text(f, 208, 294, "82 entries · 31 school · 50 repositories", 11, "Regular", MUTED, family=MONO, line_height=15)
    pill_row(b, f, 208, 330, [("School", 31, False), ("Repositories", 50, False), ("Builds & notes", 1, False)], h=32)

    # SCHOOL
    section_heading(b, f, 424, "School", "School archive →", size=28)
    b.text(f, 208, 486, "Coursework and vocational labs from SMK Negeri 3 Jepara, grouped by class and subject.", 14, "Regular", MUTED, line_height=22)
    box = b.frame("Classes", f, 208, 528, 1024, 189, bg=SURFACE, stroke=BORDER, radius=16, clip=True)
    rows = [
        ("X", "Kelas X", "4 projects", "DASAR TEKNIK JARINGAN KOMPUTER · INFORMATIKA"),
        ("XI", "Kelas XI", "3 projects", "ENGLISH · SEJARAH INDONESIA"),
        ("XII", "Kelas XII", "20 projects", "ADMINISTRASI SISTEM JARINGAN · BAHASA JAWA · BAHASA JEPANG · ENGLISH · +3"),
    ]
    for i, (roman, title, count, subjects) in enumerate(rows):
        y = 528 + i * 63
        if i > 0:
            b.line(f, 208, y, 1024)
        b.text(f, 244, y + 10, roman, 42, "Bold", GHOST, line_height=44, ls=-2)
        b.text(f, 328, y + 14, title, 16, "SemiBold", INK, line_height=20)
        b.text(f, 328 + est_w(title, 16) + 12, y + 17, count, 12, "Regular", MUTED, line_height=16)
        b.text(f, 328, y + 38, subjects, 11.5, "Regular", MUTED, line_height=16)
        b.right_text(f, 1212, y + 20, "↗", 18, color=MUTED, line_height=20)

    pkl = b.frame("PKL banner", f, 208, 736, 1024, 96, bg=SURFACE, stroke=BORDER, radius=16)
    b.frame("Icon", f, 232, 762, 44, 44, bg=ACCENT_SOFT, radius=12)
    b.center_text(f, 254, 778, "PKL", 9, "SemiBold", ACCENT, family=MONO, ls=2)
    b.text(f, 292, 754, "Kelas XII · 4 catatan", 12, "Regular", MUTED, line_height=16)
    b.text(f, 292, 774, "Jurnal Kegiatan PKL", 17, "Bold", INK, line_height=21)
    b.text(f, 292, 798, "Catatan mingguan kegiatan lapangan, instalasi, dan pembelajaran teknis selama Praktik Kerja Lapangan.", 12, "Regular", MUTED, line_height=16)
    b.text(f, 1080, 776, "Lihat jurnal →", 12, "SemiBold", INK, line_height=16)

    # REPOSITORIES
    section_heading(b, f, 884, "Repositories", "GitHub ↗    GitLab ↗", size=28)
    b.wrap(f, 208, 946, "Kernels, Android tooling, IoT firmware, and web apps. Metadata is synced from GitHub and GitLab, so languages, releases, stars, and topics stay current.", 630, size=14, color=MUTED, line_height=22)
    b.line(f, 208, 1018, 1024)
    for i, (num, label) in enumerate([("50", "REPOSITORIES"), ("2", "STARS"), ("7", "FORKS"), ("46", "LANGUAGES")]):
        x = 208 + i * 256
        b.text(f, x, 1034, num, 32, "Bold", INK, line_height=36, ls=-1.5)
        mono_label(b, f, x, 1074, label, size=9.5)
    b.line(f, 208, 1102, 1024)
    b.text(f, 208, 1120, "Language mix", 12, "Medium", INK, line_height=16)
    b.right_text(f, 1232, 1122, "Synced 12h ago · GitHub since 2023", 10, color=MUTED, family=MONO, line_height=14)
    lang_bar(b, f, 208, 1148, 1024, [(0.594, "#57534E"), (0.206, "#8B5CF6"), (0.078, "#EAB308"), (0.051, "#65A30D"), (0.039, "#2563EB"), (0.032, "#94A3B8")])
    b.text(f, 208, 1164, "● C 59.4%   ● Assembly 20.6%   ● Makefile 7.8%   ● Shell 5.1%   ● Python 3.9%   ● Other 3.2%", 9.5, "Regular", MUTED, family=MONO, line_height=14)

    sf = b.frame("Search", f, 208, 1204, 288, 36, bg=SURFACE, stroke=BORDER, radius=18)
    b.text(sf, 224, 1212, "⌕", 16, "Regular", MUTED, line_height=18)
    b.text(sf, 248, 1214, "Search repositories...", 12, "Regular", MUTED, line_height=16)
    so = b.frame("Sort", f, 1064, 1204, 168, 36, bg=SURFACE, stroke=BORDER, radius=18)
    b.text(so, 1082, 1214, "⇅  Latest update  ⌄", 12, "Medium", INK, line_height=16)

    pill_row(b, f, 208, 1256, [("All sources", 50, True), ("GitHub", 28, False), ("GitLab", 22, False), ("All", 50, True), ("Blade", 2, False), ("C", 12, False), ("C++", 2, False), ("Dockerfile", 1, False), ("Go", 3, False)], h=30)
    pill_row(b, f, 208, 1294, [("JavaScript", 4, False), ("Kotlin", 4, False), ("Python", 3, False), ("QML", 2, False), ("Shell", 5, False), ("TSX", 1, False), ("TypeScript", 4, False)], h=30)

    repos = [
        ("nyahu-project", "GITLAB", "Project repository with tooling, notes, and supporting scripts for the Nyahu workspace.", [(0.5, "#57534E"), (0.5, "#65A30D")], "● Dockerfile   ☆ 0   ⑂ 0"),
        ("reboisasi", "GITHUB", "Environmental conservation web application for tracking reforestation campaigns and tree planting.", [(0.78, "#EAB308"), (0.22, "#65A30D")], "● JavaScript   ☆ 0   ⑂ 0"),
        ("kernel-ci-kit", "GITHUB", "Reusable GitHub Actions toolkit for Android kernels: cached Clang toolchain, ccache, and release notes.", [(1.0, "#65A30D")], "● Shell   ☆ 0   ⑂ 0"),
        ("spoof-fierce", "GITHUB", "Device spoofing & per-game FPS unlock (Zygisk, WebUI) - KernelSU Next module for selene and fire.", [(0.55, "#FC6D26"), (0.25, "#A855F7"), (0.2, "#94A3B8")], "● C++   ☆ 0   ⑂ 0"),
        ("FetchVid", "GITHUB", "Batch downloader Reels/TikTok/Instagram (Go + Wails, single .exe).", [(0.6, "#06B6D4"), (0.4, "#EAB308")], "● Go   ☆ 0   ⑂ 0"),
        ("kasirin_aja", "GITLAB", "Web-based point of sale (Laravel) for product management & cashier transactions.", [(0.65, "#F97316"), (0.35, "#2563EB")], "● Blade   ☆ 0   ⑂ 0"),
    ]
    for i, (name, provider, desc, segs, meta) in enumerate(repos):
        x = 208 + (i % 3) * 349
        y = 1344 + (i // 3) * 212
        repo_card_compact(b, f, x, y, 326, 188, name, provider, desc, segs, meta)
    more = b.frame("Show more", f, 616, 1774, 208, 38, bg=SURFACE, stroke=BORDER, radius=19)
    b.center_text(more, 720, 1784, "Show 41 more   9/50", 11.5, "SemiBold", INK, line_height=16)

    # BUILDS & NOTES
    section_heading(b, f, 1868, "Builds & notes", "1 project", size=28)
    b.text(f, 208, 1930, "Local builds, experiments, and writeups shared on Telegram.", 14, "Regular", MUTED, line_height=22)
    c = b.frame("ColorOS build", f, 208, 1972, 1024, 250, bg=SURFACE, stroke=BORDER, radius=16, clip=True)
    cv = b.frame("ColorOS cover", c, 208, 1972, 460, 250, bg="#09090C", clip=True, corners=[16, 0, 0, 16])
    b.circle(cv, 232, 1900, 330, "#F97316", 0.85)
    b.circle(cv, 300, 1880, 420, "#A855F7", 0.35)
    b.circle(cv, 300, 1950, 280, "#FDE68A", 0.22)
    b.text(cv, 474, 2056, "ColorOS", 46, "SemiBold", WHITE, line_height=50, ls=-2)
    b.text(cv, 476, 2108, "16.0.10.500 CN", 15, "Medium", "#D4D4D8", line_height=20)
    b.right_text(cv, 646, 2196, "Larp? Sure.", 9, color="#A1A1AA", family=MONO, line_height=12)
    mono_label(b, c, 716, 2004, "TELEGRAM · ANDROID 16")
    b.text(c, 716, 2032, "ColorOS 16.0.10.500 CN -\nSelene", 25, "Bold", INK, line_height=30, ls=-1.5)
    b.wrap(c, 716, 2108, "ColorOS 16.0.10.500 CN port for Xiaomi Redmi 10 (selene) with build mirrors, notes, screenshots, and changelogs.", 470, size=14, color=MUTED, line_height=23)
    b.text(c, 716, 2184, "Open project →", 12, "SemiBold", INK, line_height=16)
    return f


def build_detail(b):
    f = b.frame("03 - Project Detail Desktop", 1, 0, 0, 1440, 1500, bg=PAPER, clip=True)
    b.circle(f, -220, -260, 720, ACCENT, 0.06)
    nav_bar(b, f, active="Projects")
    b.text(f, 336, 116, "← Projects", 14, "Regular", MUTED, line_height=18)
    b.text(f, 336, 156, "Personal", 12, "SemiBold", ACCENT, line_height=16)
    b.circle(f, 402, 162, 4, MUTED)
    b.text(f, 414, 156, "Android 16", 12, "Regular", MUTED, line_height=16)
    b.text(f, 336, 184, "ColorOS 16.0.10.500 CN - Selene", 38, "Bold", INK, line_height=44, ls=-2.5)
    b.wrap(f, 336, 244, "ColorOS 16.0.10.500 CN port for Xiaomi Redmi 10 (selene) with build mirrors, notes, screenshots, and changelogs.", 700, size=16, color=MUTED, line_height=26)
    b.text(f, 336, 318, "Dec 18, 2026", 11, "Regular", MUTED, family=MONO, line_height=15)
    b.text(f, 444, 316, "↗ View on Telegram", 12, "SemiBold", ACCENT, line_height=17)
    # cover
    cv = b.frame("Cover", f, 336, 352, 768, 430, bg="#0B0A10", radius=24, clip=True)
    b.circle(cv, 352, 330, 300, "#F97316", 0.9)
    b.circle(cv, 500, 380, 380, "#A855F7", 0.36)
    b.circle(cv, 470, 480, 230, "#FDE68A", 0.25)
    b.text(cv, 690, 512, "ColorOS", 64, "SemiBold", WHITE, line_height=70, ls=-3)
    b.text(cv, 692, 592, "16.0.10.500 CN", 18, "Medium", "#D4D4D8", line_height=24)
    b.right_text(cv, 1068, 736, "Larp? Sure.", 10, color="#A1A1AA", family=MONO, line_height=14)

    b.text(f, 336, 822, "Tentang build", 22, "Bold", INK, line_height=27, ls=-1)
    b.wrap(f, 336, 862, "Port ColorOS 16.0.10.500 CN untuk Xiaomi Redmi 10 (selene). Build ini di-port oleh deadadrish dan di-update oleh @Naidrahiqa07.", 700, size=15, color=MUTED, line_height=26)
    b.text(f, 336, 952, "Detail", 22, "Bold", INK, line_height=27, ls=-1)
    card = b.frame("Detail card", f, 336, 992, 700, 176, bg=SURFACE, stroke=BORDER, radius=16, clip=True)
    b.line(f, 336, 1080, 700)
    b.line(f, 686, 992, 1, 176)
    fields = [
        (360, 1008, "ROM", "ColorOS 16.0.10.500 CN"),
        (710, 1008, "Device", "Xiaomi Redmi 10 (selene)"),
        (360, 1096, "Port by", "deadadrish"),
        (710, 1096, "Updated by", "@Naidrahiqa07"),
    ]
    for x, y, label, val in fields:
        mono_label(b, f, x, y, label.upper(), size=9.5)
        b.text(f, x, y + 22, val, 14, "SemiBold", INK, line_height=18)
    b.text(f, 336, 1204, "Link", 22, "Bold", INK, line_height=27, ls=-1)
    links = [
        ("Post Telegram", False),
        ("Download Build (Mirror 1)", True),
        ("Download Build (Mirror 2)", False),
        ("Notes", False),
        ("Screenshots", False),
        ("Changelogs", False),
    ]
    for i, (label, primary) in enumerate(links):
        x = 336 + (i % 2) * 358
        y = 1248 + (i // 2) * 54
        b.frame("Link", f, x, y, 342, 44, bg=ACCENT_SOFT if primary else SURFACE, stroke=None if primary else BORDER, radius=12)
        b.text(f, x + 18, y + 13, label, 13, "SemiBold", ACCENT if primary else INK, line_height=17)
        b.right_text(f, x + 322, y + 13, "↗", 15, color=ACCENT if primary else MUTED, line_height=17)
    return f


def build_mobile_home(b):
    f = b.frame("04 - Mobile Home", 1, 0, 0, 393, 1800, bg=PAPER, clip=True)
    b.circle(f, -160, -180, 460, ACCENT, 0.07)
    b.text(f, 20, 22, "naidrahiqa", 15, "Bold", INK, ls=-2, line_height=20)
    b.frame("Theme", f, 297, 14, 36, 36, bg=SURFACE, stroke=BORDER, radius=18)
    b.frame("Theme icon", f, 309, 26, 12, 12, bg=SURFACE, stroke=MUTED, radius=6, stroke_w=1.2)
    menu = b.frame("Menu", f, 341, 14, 36, 36, bg=SURFACE, stroke=BORDER, radius=12)
    for i in range(3):
        b.line(menu, 341 + 10, 14 + 12 + i * 5, 16, 1.5, color=INK)

    b.text(f, 20, 108, "FAQIH ARDIAN\nSYAH", 42, "Bold", INK, line_height=40, ls=-3.5)
    button(b, f, 20, 214, 152, 42, "Explore work →", True, 13)
    button(b, f, 184, 214, 132, 42, "Get in touch", False, 13)
    stats = [("50", "REPOSITORIES", 292), ("31", "SCHOOL PROJECTS", 348), ("15", "CERTIFICATES", 404)]
    for i, (num, label, y) in enumerate(stats):
        if i > 0:
            b.line(f, 20, y - 12, 353)
        b.text(f, 20, y, num, 34, "Bold", INK, line_height=38, ls=-1.5)
        b.right_text(f, 373, y + 12, label, 8.5, color=MUTED, family=MONO, ls=9, style="Medium")

    b.line(f, 20, 468, 353)
    b.line(f, 20, 572, 353)
    specs = [
        (20, 484, "BASED IN", "Jepara, Indonesia"),
        (212, 484, "FOCUS", "Kernel, IoT, security"),
        (20, 530, "STACK", "C, Linux, TypeScript"),
        (212, 530, "STATUS", "Open to collaborate"),
    ]
    for x, y, k, v in specs:
        mono_label(b, f, x, y, k, size=8.5, ls=9)
        b.text(f, x, y + 15, v, 12, "SemiBold", INK, line_height=15)

    section_heading(b, f, 636, "About", x=20, w=353, size=28)
    b.wrap(f, 20, 698, "Hi, I'm Faqih Ardian Syah (just 'Faqih' is fine!). I'm a Network & Computer Engineering (TKJ) student from Jepara, Indonesia, with a deep fascination for low-level systems, networking, and cybersecurity.", 353, size=14, color=MUTED, line_height=24)

    section_heading(b, f, 884, "Stack", x=20, w=353, size=28)
    tech = [
        (0, 0, "C", "C", "Kernel & system dev"),
        (1, 0, "L", "Linux", "Daily driver & kernel"),
        (0, 1, "P", "Python", "Tooling & exploit dev"),
        (1, 1, "T", "TypeScript", "Modern fullstack"),
        (0, 2, "N", "Next.js", "App router & SSR"),
        (1, 2, "G", "Go", "Daemons & net tools"),
        (0, 3, "S", "Supabase", "Postgres & auth"),
        (1, 3, "G", "Git", "Workflow control"),
    ]
    for col, row, letter, name, desc in tech:
        stack_item(b, f, 20 + col * 192, 940 + row * 58, letter, name, desc)

    section_heading(b, f, 1238, "Selected work", "All →", x=20, w=353, size=28)
    c = b.frame("Featured", f, 20, 1302, 353, 334, bg=SURFACE, stroke=BORDER, radius=16, clip=True)
    osint_cover(b, c, 20, 1302, 353, 174, compact=True)
    mono_label(b, c, 36, 1492, "KEAMANAN JARINGAN", size=8.5)
    b.wrap(c, 36, 1512, "Investigasi OSINT & Analisis Ancaman Phishing", 310, size=17, color=INK, line_height=21, style="Bold")
    b.wrap(c, 36, 1560, "Praktik OSINT untuk mendeteksi domain tiruan dan mitigasi phishing.", 310, size=12.5, color=MUTED, line_height=18)
    b.text(c, 36, 1612, "Open project →", 11.5, "SemiBold", INK, line_height=15)
    return f


def build_mobile_detail(b):
    f = b.frame("05 - Mobile Project Detail", 1, 0, 0, 393, 1320, bg=PAPER, clip=True)
    b.circle(f, -160, -180, 460, ACCENT, 0.07)
    b.text(f, 20, 22, "naidrahiqa", 15, "Bold", INK, ls=-2, line_height=20)
    b.frame("Theme", f, 297, 14, 36, 36, bg=SURFACE, stroke=BORDER, radius=18)
    b.frame("Theme icon", f, 309, 26, 12, 12, bg=SURFACE, stroke=MUTED, radius=6, stroke_w=1.2)
    menu = b.frame("Menu", f, 341, 14, 36, 36, bg=SURFACE, stroke=BORDER, radius=12)
    for i in range(3):
        b.line(menu, 341 + 10, 14 + 12 + i * 5, 16, 1.5, color=INK)

    b.text(f, 20, 102, "← Projects", 13, "Regular", MUTED, line_height=17)
    b.text(f, 20, 136, "Personal", 11.5, "SemiBold", ACCENT, line_height=15)
    b.circle(f, 78, 141, 4, MUTED)
    b.text(f, 90, 136, "Android 16", 11.5, "Regular", MUTED, line_height=15)
    b.text(f, 20, 160, "ColorOS 16.0.10.500\nCN - Selene", 28, "Bold", INK, line_height=31, ls=-2)
    b.wrap(f, 20, 236, "ColorOS 16.0.10.500 CN port for Xiaomi Redmi 10 (selene) with build mirrors, notes, screenshots, and changelogs.", 353, size=13.5, color=MUTED, line_height=21)
    b.text(f, 20, 316, "Dec 18, 2026", 10.5, "Regular", MUTED, family=MONO, line_height=14)
    b.text(f, 116, 314, "↗ View on Telegram", 11.5, "SemiBold", ACCENT, line_height=16)

    cv = b.frame("Cover", f, 20, 350, 353, 198, bg="#0B0A10", radius=18, clip=True)
    b.circle(cv, 26, 300, 180, "#F97316", 0.9)
    b.circle(cv, 110, 330, 220, "#A855F7", 0.36)
    b.text(cv, 166, 438, "ColorOS", 34, "SemiBold", WHITE, line_height=38, ls=-2)
    b.text(cv, 168, 476, "16.0.10.500 CN", 11.5, "Medium", "#D4D4D8", line_height=15)

    b.text(f, 20, 584, "Tentang build", 18, "Bold", INK, line_height=22, ls=-1)
    b.wrap(f, 20, 616, "Port ColorOS 16.0.10.500 CN untuk Xiaomi Redmi 10 (selene). Build ini di-port oleh deadadrish dan di-update oleh @Naidrahiqa07.", 353, size=13, color=MUTED, line_height=22)
    card = b.frame("Detail card", f, 20, 704, 353, 142, bg=SURFACE, stroke=BORDER, radius=14, clip=True)
    b.line(f, 20, 774, 353)
    b.line(f, 198, 704, 1, 142)
    fields = [
        (36, 720, "ROM", "ColorOS 16.0.10.500 CN"),
        (214, 720, "Device", "Xiaomi Redmi 10"),
        (36, 790, "Port by", "deadadrish"),
        (214, 790, "Updated by", "@Naidrahiqa07"),
    ]
    for x, y, label, val in fields:
        mono_label(b, f, x, y, label.upper(), size=8.5, ls=8)
        b.text(f, x, y + 18, val, 12, "SemiBold", INK, line_height=15)

    b.text(f, 20, 884, "Link", 18, "Bold", INK, line_height=22, ls=-1)
    for i, (label, primary) in enumerate(
        [("Post Telegram", False), ("Download Build (Mirror 1)", True), ("Download Build (Mirror 2)", False), ("Notes", False)]
    ):
        y = 922 + i * 54
        b.frame("Link", f, 20, y, 353, 44, bg=ACCENT_SOFT if primary else SURFACE, stroke=None if primary else BORDER, radius=12)
        b.text(f, 38, y + 13, label, 13, "SemiBold", ACCENT if primary else INK, line_height=17)
        b.right_text(f, 353, y + 13, "↗", 15, color=ACCENT if primary else MUTED, line_height=17)

    # sticky action bar
    bar = b.frame("Sticky action bar", f, 0, 1218, 393, 102, bg=PAPER, bg_alpha=0.94, clip=True)
    b.line(bar, 0, 1218, 393, color=BORDER)
    btn = b.frame("View on Telegram", bar, 20, 1236, 353, 48, bg=INK, radius=24)
    b.center_text(bar, 20 + 176.5, 1251, "↗ View on Telegram", 13.5, "SemiBold", OFFWHITE, line_height=18)
    return f


def build_design_system(b):
    f = b.frame("06 - Design System", 1, 0, 0, 1440, 1250, bg=PAPER, clip=True)
    b.circle(f, -200, -260, 640, ACCENT, 0.05)
    b.text(f, 64, 54, "Design system", 40, "Bold", INK, line_height=46, ls=-3)
    b.text(f, 64, 108, "Naidrahiqa UI concept: warm editorial, hairline structure, one accent, quiet natural motion.", 15, "Regular", MUTED, line_height=22)
    b.line(f, 64, 154, 1312)

    # COLOR
    b.text(f, 64, 184, "Color", 15, "SemiBold", INK, line_height=19)
    swatches = [
        ("Paper", PAPER, INK),
        ("Surface", SURFACE, INK),
        ("Sunken", SUNKEN, INK),
        ("Hairline", BORDER, INK),
        ("Ink", INK, OFFWHITE),
        ("Muted", MUTED, OFFWHITE),
        ("Accent", ACCENT, OFFWHITE),
        ("Accent soft", ACCENT_SOFT, ACCENT),
    ]
    for i, (name, hex_color, tc) in enumerate(swatches):
        x = 64 + i * 164
        b.frame(f"Swatch {name}", f, x, 214, 148, 76, bg=hex_color, stroke=BORDER, radius=12)
        b.text(f, x, 300, name, 12, "SemiBold", INK, line_height=16)
        b.text(f, x, 318, hex_color, 10, "Regular", MUTED, family=MONO, line_height=14)

    # TYPOGRAPHY
    b.text(f, 64, 384, "Typography", 15, "SemiBold", INK, line_height=19)
    b.text(f, 64, 420, "FAQIH ARDIAN", 56, "Bold", INK, line_height=58, ls=-4.5)
    mono_label(b, f, 64, 486, "DISPLAY / INTER BOLD 56-72 / -4.5% TRACKING")
    b.text(f, 64, 524, "Work & repositories", 32, "Bold", INK, line_height=36, ls=-2.5)
    mono_label(b, f, 64, 568, "HEADING / INTER BOLD 28-56 / -2.5% TRACKING")
    b.wrap(f, 64, 608, "Networking student building kernels, networks, and security tools. Low-level systems, IoT telemetry, and network security.", 560, size=14, color=MUTED, line_height=23)
    mono_label(b, f, 64, 672, "BODY / INTER REGULAR 14-16 / 1.6 LINE HEIGHT")
    b.text(f, 64, 710, "MINGGU 3 · 14 - 18 DESEMBER", 10, "Medium", MUTED, family=MONO, ls=12, line_height=14)
    mono_label(b, f, 64, 732, "META / JETBRAINS MONO 10 / UPPERCASE 12%")

    b.text(f, 776, 384, "Type & color rules", 15, "SemiBold", INK, line_height=19)
    rules = [
        "Inter for UI and display; JetBrains Mono for metadata, counts, and dates.",
        "Headlines use tight tracking and balanced wrapping; body copy stays relaxed.",
        "One accent (#E11D48) locked across CTAs, active states, links, and focus rings.",
        "Hairline borders carry structure; cards are only used when elevation matters.",
        "No decorative eyebrows, version labels, or multi-color glyph noise.",
    ]
    ry = 420
    for rule in rules:
        b.circle(f, 778, ry + 7, 4, ACCENT)
        b.wrap(f, 792, ry, rule, 574, size=13, color=MUTED, line_height=21)
        ry += 46

    # COMPONENTS (left column)
    b.text(f, 64, 800, "Components", 15, "SemiBold", INK, line_height=19)
    button(b, f, 64, 836, 138, 42, "Get in touch →", True, 12.5)
    button(b, f, 212, 836, 124, 42, "Explore work", False, 12.5)
    b.frame("Active nav", f, 346, 840, 84, 34, bg=INK, radius=17)
    b.center_text(f, 388, 849, "Projects", 12, "Medium", OFFWHITE, line_height=16)
    pill(b, f, 442, 842, "All", 50, True)
    pill(b, f, 518, 842, "GitHub", 28, False)
    pill(b, f, 616, 842, "2026", None, False)

    sf = b.frame("Search", f, 64, 898, 220, 38, bg=SURFACE, stroke=BORDER, radius=19)
    b.text(sf, 80, 908, "⌕", 16, "Regular", MUTED, line_height=18)
    b.text(sf, 102, 909, "Search repositories...", 12, "Regular", MUTED, line_height=16)
    so = b.frame("Sort", f, 296, 898, 150, 38, bg=SURFACE, stroke=BORDER, radius=19)
    b.text(so, 312, 909, "⇅  Latest update ⌄", 11.5, "Medium", INK, line_height=16)
    pill(b, f, 458, 902, "All years", None, False)
    pill(b, f, 558, 902, "C", 12, False)
    pill(b, f, 616, 902, "Shell", 5, False)

    repo_card_compact(b, f, 64, 962, 326, 180, "reboisasi", "GITHUB", "Environmental conservation web app for tracking reforestation campaigns and tree planting.", [(0.78, "#EAB308"), (0.22, "#65A30D")], "● JavaScript   ☆ 0   ⑂ 0")
    # language bar specimen
    b.text(f, 420, 964, "Language bar", 12, "SemiBold", INK, line_height=16)
    lang_bar(b, f, 420, 994, 304, [(0.594, "#57534E"), (0.206, "#8B5CF6"), (0.078, "#EAB308"), (0.051, "#65A30D"), (0.039, "#2563EB"), (0.032, "#94A3B8")])
    b.text(f, 420, 1010, "● C 59.4%  ● Assembly 20.6%  ● Shell 5.1%", 9.5, "Regular", MUTED, family=MONO, line_height=13)
    b.text(f, 420, 1050, "Shape & spacing", 12, "SemiBold", INK, line_height=16)
    b.wrap(f, 420, 1072, "Cards 16px radius, media 12px, controls full pill.\n1px hairline #E7E6E1, content max-width 1024.\nSection spacing 80-96px; grid gap 20-24px.", 304, size=12, color=MUTED, line_height=20)

    # MOTION (right column)
    b.text(f, 776, 800, "Motion & interaction", 15, "SemiBold", INK, line_height=19)
    motion = [
        ("Soft lift", "Cards rise 3px on hover with a tinted shadow; buttons rise 2px and press back on click."),
        ("Scroll reveal", "18px rise + 0.995 scale over 700ms cubic-bezier(0.22, 1, 0.36, 1), staggered 35-70ms in grids."),
        ("Ambient depth", "A 6% rose radial wash at the top-left; paper grain stays subtle and fixed."),
        ("Reduced motion", "Every transform and reveal collapses to an instant static state."),
    ]
    my = 838
    for title, desc in motion:
        b.circle(f, 778, my + 7, 4, ACCENT)
        b.text(f, 792, my, title, 13, "SemiBold", INK, line_height=17)
        b.wrap(f, 792, my + 20, desc, 570, size=12.5, color=MUTED, line_height=19)
        my += 76

    b.line(f, 64, 1144, 1312)
    b.text(f, 64, 1164, "Naidrahiqa UI concept / built with FigCraft", 10, "Medium", MUTED, family=MONO, ls=8, line_height=14)
    b.right_text(f, 1376, 1164, "01 Home · 02 Projects · 03 Detail · 04-05 Mobile · 06 System", 10, color=MUTED, family=MONO, line_height=14)
    return f


def main():
    b = Board()
    f1 = build_home(b)
    f2 = build_projects(b)
    f3 = build_detail(b)
    f4 = build_mobile_home(b)
    f5 = build_mobile_detail(b)
    f6 = build_design_system(b)

    b.move_frame(f1, 0, 0)
    b.move_frame(f2, 1520, 0)
    b.move_frame(f3, 3040, 0)
    b.move_frame(f4, 0, 3740)
    b.move_frame(f5, 473, 3740)
    b.move_frame(f6, 946, 3740)

    doc = {
        "comments": [],
        "current_page": 1,
        "document_colors": [],
        "format": "figcraft",
        "imageIndex": [],
        "name": "Naidrahiqa UI v2",
        "next_id": b.next_id,
        "nodes": b.nodes,
        "pages": [1],
        "styles": [],
        "variables": {"collections": [], "variables": []},
        "version": 1,
    }
    WORK_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    json_path = WORK_DIR / "naidrahiqa-ui-v2.json"
    fig_path = OUT_DIR / "naidrahiqa-ui-v2.figcraft"
    json_path.write_text(json.dumps(doc))

    res = subprocess.run(["figcraft-cli", "convert", str(json_path), str(fig_path)], capture_output=True, text=True)
    if res.returncode != 0:
        print("convert failed:", res.stderr)
        raise SystemExit(res.returncode)
    print(f"Created {fig_path}")
    subprocess.run(["figcraft-cli", "info", str(fig_path)])

    # render full board preview
    res = subprocess.run(["figcraft-cli", "render", "--out", str(OUT_DIR / "naidrahiqa-ui-v2.png"), str(fig_path)], capture_output=True, text=True)
    print(res.stdout, res.stderr)

    # export each top-level frame
    frames_dir = OUT_DIR / "ui-v2"
    frames_dir.mkdir(exist_ok=True)
    res = subprocess.run(["figcraft-cli", "export", "--out", str(frames_dir), str(fig_path)], capture_output=True, text=True)
    print(res.stdout[-500:], res.stderr[-600:])


if __name__ == "__main__":
    main()
