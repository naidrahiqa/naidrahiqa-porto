#!/usr/bin/env python3
"""Build the Field Manual UI concept for Naidrahiqa in native FigCraft format."""

import json
import subprocess
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "design"
WORK_DIR = Path("/tmp/opencode/field_manual")
ASSETS = Path("/tmp/opencode/assets")

PAPER = "#F2F3EE"
PAPER_ALT = "#E7E9E2"
INK = "#101214"
MUTED = "#5E6368"
RULE = "#C7CAC3"
COBALT = "#1F3FD8"
OFF = "#F7F8F4"

SANS = "Inter Tight"
MONO = "IBM Plex Mono"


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


def stroke_def(hex_color, weight=1.0):
    return {
        "strokes": [
            {
                "type": "solid",
                "color": rgba(hex_color),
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
    factor = 0.6 if mono else 0.51
    longest = max((len(line) for line in text.split("\n")), default=0)
    return longest * size * (factor + ls / 100.0)


class Board:
    def __init__(self, name="Naidrahiqa Field Manual", page_bg="#D9DCD5"):
        self.next_id = 2
        self.nodes = {}
        self.abs = {1: (0.0, 0.0)}
        self.images = {}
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
                    "background": rgba(INK),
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
        stroke=None,
        stroke_w=1.0,
        clip=False,
        img_path=None,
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
            "fills": solid_fill(bg) if bg else [],
        }
        if stroke:
            s = stroke_def(stroke, stroke_w)
            node["strokes"] = s["strokes"]
            node["stroke"] = s["stroke"]
        self.add(node)
        self.attach(parent, nid)
        self.abs[nid] = (float(x), float(y))
        if img_path:
            self.images[nid] = {"path": str(img_path), "width": float(w), "height": float(h)}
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
    ):
        lh = float(line_height or size * 1.3)
        lines = text.count("\n") + 1
        w = float(width) if width else max(12.0, est_w(text, size, ls, family == MONO) + 10)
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
            "fills": solid_fill(color),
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
        lh = line_height or size * 1.55
        factor = 0.6 if family == MONO else 0.51
        chars = max(10, int(width / (size * factor)))
        lines = []
        for para in text.split("\n"):
            lines.extend(
                textwrap.wrap(para, chars, break_long_words=False, break_on_hyphens=False)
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

    def right_text(self, parent, right_x, y, text, size=13, style="Regular", color=INK, **kw):
        mono = kw.get("family", SANS) == MONO
        ls = kw.get("ls", 0.0)
        x = right_x - est_w(text, size, ls, mono)
        return self.text(parent, x, y, text, size=size, style=style, color=color, **kw)

    def center_text(self, parent, cx, y, text, size=13, style="Regular", color=INK, **kw):
        mono = kw.get("family", SANS) == MONO
        ls = kw.get("ls", 0.0)
        x = cx - est_w(text, size, ls, mono) / 2
        return self.text(parent, x, y, text, size=size, style=style, color=color, **kw)

    def line(self, parent, x, y, w, h=1, color=INK):
        return self.frame("Rule", parent, x, y, w, h, bg=color)

    def vline(self, parent, x, y, h, w=1, color=RULE):
        return self.frame("Rule", parent, x, y, w, h, bg=color)

    def move_frame(self, fid, ox, oy):
        self.nodes[str(fid)]["transform"] = [1.0, 0.0, 0.0, 1.0, float(ox), float(oy)]
        self.abs[fid] = (float(ox), float(oy))


# ---------------- pieces ----------------


def nav(b, f, active=""):
    b.frame("Link square", f, 64, 27, 9, 9, bg=COBALT)
    b.text(f, 82, 20, "naidrahiqa", 18, "Bold", INK, ls=-3.5, line_height=24)
    links = [
        ("About", 852),
        ("Projects", 928),
        ("Journal", 1012),
        ("Achievements", 1090),
        ("Contact", 1210),
    ]
    for label, x in links:
        if label == active:
            b.text(f, x, 22, label, 14, "SemiBold", INK, line_height=18)
            b.frame("Active underline", f, x, 46, est_w(label, 14, 0) + 2, 2, bg=COBALT)
        else:
            b.text(f, x, 22, label, 14, "Medium", MUTED, line_height=18)
    # theme indicator — a plain outlined square, no pill
    b.frame("Theme", f, 1336, 23, 18, 18, stroke=INK, stroke_w=1.2)
    b.frame("Theme inner", f, 1341, 28, 8, 8, bg=INK)
    b.line(f, 64, 64, 1312, 1.5, INK)


def button(b, f, x, y, w, h, label, variant="ink"):
    if variant == "ink":
        b.frame("Button", f, x, y, w, h, bg=INK)
        b.center_text(f, x + w / 2, y + (h - 19) / 2, label, 14.5, "SemiBold", OFF, line_height=19)
    elif variant == "outline":
        b.frame("Button", f, x, y, w, h, stroke=INK, stroke_w=1.2)
        b.center_text(f, x + w / 2, y + (h - 19) / 2, label, 14.5, "SemiBold", INK, line_height=19)
    elif variant == "light":
        b.frame("Button", f, x, y, w, h, bg=OFF)
        b.center_text(f, x + w / 2, y + (h - 19) / 2, label, 14.5, "SemiBold", INK, line_height=19)


def section_head(b, f, y, title, link=None, size=42):
    b.text(f, 64, y, title, size, "Bold", INK, ls=-3, line_height=size * 1.12)
    if link:
        b.right_text(f, 1376, y + size * 0.72, link, 14, "Medium", MUTED, line_height=18)
    b.line(f, 64, y + size * 1.12 + 16, 1312, 1.5, INK)


def image_frame(b, f, name, x, y, w, h, img_key, bg=PAPER_ALT):
    return b.frame(name, f, x, y, w, h, bg=bg, clip=True, img_path=ASSETS / img_key)


def build_home(b):
    f = b.frame("01 - Home Desktop", 1, 0, 0, 1440, 4210, bg=PAPER, clip=True)
    # outer vertical grid rules
    b.vline(f, 64, 64, 4146, w=1, color=RULE)
    b.vline(f, 1376, 64, 4146, w=1, color=RULE)
    nav(b, f)

    # HERO
    b.text(f, 64, 132, "Faqih Ardian", 118, "Bold", INK, ls=-5.5, line_height=110)
    b.text(f, 64, 242, "Syah", 118, "Bold", COBALT, ls=-5.5, line_height=110)
    # stats column right
    b.line(f, 1040, 140, 336, 1.5, INK)
    stats = [("50", "repositories", 154), ("31", "school projects", 236), ("15", "certificates", 318)]
    for i, (num, label, y) in enumerate(stats):
        b.text(f, 1040, y, num, 46, "Bold", INK, ls=-2, line_height=50)
        b.text(f, 1136, y + 28, label, 13, "Regular", MUTED, family=MONO, line_height=17)
        b.line(f, 1040, y + 74, 336, 1, INK if i == 2 else RULE)
    button(b, f, 64, 424, 190, 50, "Explore work →", "ink")
    button(b, f, 266, 424, 170, 50, "Get in touch", "outline")
    # spec rail
    b.line(f, 64, 584, 1312, 1.5, INK)
    specs = [
        ("Based in", "Jepara, Indonesia"),
        ("Focus", "Kernel, IoT, security"),
        ("Stack", "C, Linux, TypeScript"),
        ("Status", "Open to collaborate"),
    ]
    for i, (k, v) in enumerate(specs):
        x = 64 + i * 336
        if i > 0:
            b.vline(f, x - 24, 604, 48, 1, RULE)
        b.text(f, x, 604, k, 12, "Regular", MUTED, family=MONO, line_height=16)
        b.text(f, x, 626, v, 15, "SemiBold", INK, line_height=20)

    # ABOUT
    section_head(b, f, 722, "About")
    image_frame(b, f, "IMG_profile", 64, 812, 300, 330, "profile.jpg")
    b.text(f, 64, 1156, "Faqih Ardian Syah · Jepara", 12, "Regular", MUTED, family=MONO, line_height=16)
    b.wrap(
        f,
        424,
        812,
        "Hi, I'm Faqih Ardian Syah (just 'Faqih' is fine!). I'm a Network & Computer Engineering (TKJ) student from Jepara, Indonesia, with a deep fascination for low-level systems, networking, and cybersecurity. My daily routine revolves around building functional systems, breaking things to see how they tick, and documenting the journey.",
        952,
        size=25,
        color=INK,
        line_height=37,
        style="Medium",
    )
    b.line(f, 424, 1014, 460, 1, INK)
    b.line(f, 916, 1014, 460, 1, INK)
    b.text(f, 424, 1032, "Current Focus", 15, "SemiBold", INK, line_height=19)
    b.wrap(
        f,
        424,
        1062,
        "Right now, I'm deep into custom kernel development for the Redmi 10 2022 (selene).",
        440,
        size=15,
        color=MUTED,
        line_height=24,
    )
    b.text(f, 916, 1032, "What's Next?", 15, "SemiBold", INK, line_height=19)
    b.wrap(
        f,
        916,
        1062,
        "I'm always open to collaborating on challenging projects, exchanging insights with fellow developers, and building tools that genuinely solve problems.",
        440,
        size=15,
        color=MUTED,
        line_height=24,
    )

    # STACK
    section_head(b, f, 1210, "Stack")
    tech = [
        ("C", "Kernel & system dev"),
        ("Linux", "Daily driver & kernel"),
        ("Shell", "Bash & POSIX scripting"),
        ("Python", "Tooling & exploit dev"),
        ("TypeScript", "Modern fullstack"),
        ("Next.js", "App router & SSR"),
        ("Go", "Daemons & network tools"),
        ("Kotlin", "Android tinkering"),
        ("Supabase", "Postgres & secure auth"),
        ("Tailwind CSS", "Interface styling"),
        ("Git", "Workflow control"),
        ("Hyprland", "Wayland desktop rice"),
    ]
    for i, (name, desc) in enumerate(tech):
        col = i % 3
        row = i // 3
        x = 424 + col * 324
        y = 1210 + row * 54
        b.line(f, x, y, 300, 1, RULE)
        b.text(f, x, y + 12, name, 16, "SemiBold", INK, line_height=20)
        b.text(f, x, y + 32, desc, 13, "Regular", MUTED, line_height=17)

    # SELECTED WORK
    section_head(b, f, 1462, "Selected work", "All projects →")
    # feature spread
    b.frame("Feature project", f, 64, 1540, 1312, 440, stroke=INK, stroke_w=1)
    image_frame(b, f, "IMG_osint", 64, 1540, 760, 440, "osint.png")
    b.frame("Feature cobalt", f, 824, 1540, 552, 440, bg=COBALT)
    b.text(f, 860, 1578, "Keamanan Jaringan", 13, "Regular", OFF, family=MONO, line_height=17)
    b.wrap(f, 860, 1636, "Investigasi OSINT & Analisis Ancaman Phishing", 470, size=34, color=OFF, line_height=41, style="Bold", ls=-2, max_lines=3)
    b.wrap(
        f,
        860,
        1784,
        "Praktik investigasi sumber terbuka (OSINT) untuk mendeteksi domain tiruan, analisis header email palsu, dan mitigasi phishing.",
        456,
        size=16,
        color="#DDE3FF",
        line_height=25,
    )
    b.text(f, 860, 1918, "Open project →", 15, "SemiBold", OFF, line_height=20)
    b.line(f, 860, 1944, 118, 2, OFF)

    # secondary projects (editorial columns)
    b.vline(f, 716, 2020, 300, 1, RULE)
    # left
    b.text(f, 64, 2016, "Administrasi Sistem Jaringan", 12, "Regular", MUTED, family=MONO, line_height=16)
    b.text(f, 64, 2044, "Perancangan Topologi Jaringan B", 27, "Bold", INK, ls=-1.5, line_height=32)
    b.wrap(
        f,
        64,
        2090,
        "Implementasi arsitektur jaringan B dengan segmentasi multi-VLAN, redundant link, dan analisis bandwidth.",
        400,
        size=14,
        color=MUTED,
        line_height=22,
    )
    image_frame(b, f, "IMG_topologi", 500, 2016, 190, 104, "topologi.png")
    b.text(f, 64, 2226, "Open project →", 14, "SemiBold", INK, line_height=18)
    # right
    b.text(f, 752, 2016, "Administrasi Sistem Jaringan", 12, "Regular", MUTED, family=MONO, line_height=16)
    b.text(f, 752, 2044, "Junior Network Administrator (JNA)", 27, "Bold", INK, ls=-1.5, line_height=32)
    b.wrap(
        f,
        752,
        2090,
        "Simulasi arsitektur jaringan skala enterprise menggunakan Cisco Packet Tracer mencakup routing, switching, dan layanan server.",
        400,
        size=14,
        color=MUTED,
        line_height=22,
    )
    image_frame(b, f, "IMG_jna", 1188, 2016, 188, 104, "jna.png")
    b.text(f, 752, 2226, "Open project →", 14, "SemiBold", INK, line_height=18)

    # LATEST REPOSITORIES — index table
    section_head(b, f, 2390, "Latest repositories", "All repositories →")
    repos = [
        ("android-kernel-xiaomi-mt6768-k419", "Selene S Vendor 4.19", "C", "0", "2"),
        ("EsTehAnget-Release", "EsTehAnget Kernel releases for Xiaomi Redmi 10 2022 (selene) - MT6768", "Shell", "0", "0"),
        ("reboisasi", "Environmental conservation web application for tracking reforestation campaigns, tree growth milestones, and community volunteer contributions.", "JavaScript", "0", "0"),
    ]
    for i, (name, desc, lang, stars, forks) in enumerate(repos):
        y = 2468 + i * 92
        b.line(f, 64, y, 1312, 1, INK if i == 0 else RULE)
        b.text(f, 64, y + 22, name, 15, "SemiBold", INK, family=MONO, ls=-1, line_height=20)
        b.wrap(f, 416, y + 18, desc, 540, size=13.5, color=MUTED, line_height=20, max_lines=2)
        b.text(f, 1010, y + 24, lang, 12, "Regular", MUTED, family=MONO, line_height=16)
        b.text(f, 1170, y + 24, f"★ {stars}   ⑂ {forks}", 12, "Regular", MUTED, family=MONO, line_height=16)
        b.right_text(f, 1376, y + 24, "↗", 18, color=INK, line_height=20)
    b.line(f, 64, 2744, 1312, 1, INK)

    # FIELD NOTES — asymmetric journal
    section_head(b, f, 2822, "Field notes", "All journal →")
    image_frame(b, f, "IMG_pkl3", 64, 2900, 620, 360, "pkl3.jpg")
    b.text(f, 64, 3280, "Minggu 3 · 14 - 18 Desember 2026", 12, "Regular", MUTED, family=MONO, line_height=16)
    b.text(f, 64, 3308, "Crosscheck SN, Perbaikan Videotron, dan Jalur ODP", 27, "Bold", INK, ls=-1.5, line_height=32)
    b.wrap(
        f,
        64,
        3352,
        "Minggu ketiga diisi perawatan perangkat dan pekerjaan lapangan: crosscheck serial number, perbaikan kabel RJ45 videotron GIK, sampai menentukan titik tiang, panjang jalur, dan jumlah ODP.",
        620,
        size=14,
        color=MUTED,
        line_height=22,
    )
    b.text(f, 64, 3446, "Baca catatan lengkap →", 14, "SemiBold", INK, line_height=18)
    # right compact entries
    b.line(f, 736, 2900, 640, 1, INK)
    image_frame(b, f, "IMG_pkl2", 736, 2920, 180, 110, "pkl2.jpg")
    b.text(f, 940, 2920, "Minggu 2 · 7 - 12 Desember", 11.5, "Regular", MUTED, family=MONO, line_height=15)
    b.text(f, 940, 2944, "Report Bandwidth, Captive Portal, dan Taman Bhinneka", 20, "Bold", INK, ls=-1, line_height=24)
    b.wrap(
        f,
        940,
        3004,
        "Minggu kedua diisi pekerjaan kantor dan lapangan: rekap bandwidth, crosscheck serial number, captive portal Ruijie, titik homepass, sampai opening Taman Bhinneka.",
        430,
        size=13,
        color=MUTED,
        line_height=20,
        max_lines=2,
    )
    b.line(f, 736, 3046, 640, 1, RULE)
    image_frame(b, f, "IMG_pkl1", 736, 3068, 180, 110, "pkl1.jpg")
    b.text(f, 940, 3068, "Minggu 1 · 1 - 4 Desember", 11.5, "Regular", MUTED, family=MONO, line_height=15)
    b.text(f, 940, 3092, "Orientasi Kerja dan Survei Jaringan", 20, "Bold", INK, ls=-1, line_height=24)
    b.wrap(
        f,
        940,
        3152,
        "Minggu pertama dipakai untuk orientasi kerja, mempelajari topologi jaringan kantor, survei tiang di lapangan, dan mengukur jalur kabel lewat Google Earth.",
        430,
        size=13,
        color=MUTED,
        line_height=20,
        max_lines=2,
    )
    b.line(f, 736, 3194, 640, 1, RULE)
    b.line(f, 736, 3240, 640, 1.5, INK)
    b.text(f, 736, 3264, "PKL · Kelas XII", 12, "Regular", MUTED, family=MONO, line_height=16)
    b.text(f, 736, 3292, "16 hari hadir · 0 izin / sakit / alpa", 22, "SemiBold", INK, ls=-1, line_height=27)
    b.text(f, 736, 3330, "Kehadiran dari daftar hadir PKL per 18 Desember 2026.", 13, "Regular", MUTED, line_height=18)
    b.line(f, 736, 3364, 640, 1.5, INK)

    # ACHIEVEMENTS — compact record
    section_head(b, f, 3540, "Achievements", "View all →")
    b.text(f, 64, 3624, "Selected records", 13, "Regular", MUTED, family=MONO, line_height=17)
    b.text(f, 64, 3662, "2nd Place - LKS Kabupaten Jepara 2026", 24, "Bold", INK, ls=-1.5, line_height=28)
    b.text(f, 64, 3698, "Lomba Kompetensi Siswa (LKS) Jepara - IT Network System Administration", 14, "Regular", MUTED, line_height=20)
    b.line(f, 704, 3624, 672, 1, INK)
    b.text(f, 704, 3642, "2026", 12, "Regular", MUTED, family=MONO, line_height=16)
    b.text(f, 704, 3668, "IONIC 2026 - Peserta Kategori Networking", 18, "SemiBold", INK, line_height=23)
    b.text(f, 704, 3698, "IoT and Networking Competition (IONIC) 2026 - Politeknik Elektronika Negeri Surabaya", 13, "Regular", MUTED, line_height=19)
    b.line(f, 704, 3724, 672, 1, RULE)
    b.text(f, 704, 3742, "2026", 12, "Regular", MUTED, family=MONO, line_height=16)
    b.text(f, 704, 3768, "Badan Ekraf Digital Talent (BDT) 2026 - Pelatihan", 18, "SemiBold", INK, line_height=23)
    b.text(f, 704, 3798, "Pelatihan Badan Ekraf Digital Talent 2026.", 13, "Regular", MUTED, line_height=19)
    b.line(f, 704, 3838, 672, 1, RULE)

    # CTA — cobalt block
    b.frame("CTA", f, 64, 3890, 1312, 260, bg=COBALT)
    b.text(f, 104, 3930, "Let's build something\nthat lasts", 48, "Bold", OFF, ls=-3, line_height=52)
    b.wrap(
        f,
        840,
        3934,
        "Interested in systems programming, IoT telemetry, or cybersecurity? The inbox is always open for ideas and collaborations.",
        480,
        size=15,
        color="#DDE3FF",
        line_height=24,
    )
    button(b, f, 104, 4050, 180, 46, "Get in touch →", "light")
    b.text(f, 306, 4064, "GitHub ↗", 14, "Medium", OFF, line_height=19)
    return f


def build_projects(b):
    f = b.frame("02 - Projects Index", 1, 0, 0, 1440, 2520, bg=PAPER, clip=True)
    b.vline(f, 64, 64, 2456, 1, RULE)
    b.vline(f, 1376, 64, 2456, 1, RULE)
    nav(b, f, active="Projects")
    b.text(f, 64, 120, "Work & repositories", 58, "Bold", INK, ls=-4, line_height=64)
    b.wrap(
        f,
        64,
        206,
        "School showcases organized by class and subject, the weekly PKL field journal, and personal builds in Linux kernels, IoT sensor networks, and CTF utilities.",
        680,
        size=17,
        color=MUTED,
        line_height=27,
    )
    b.text(f, 64, 296, "82 entries   ·   31 school   ·   50 repositories", 13, "Regular", MUTED, family=MONO, line_height=17)
    for i, (label, count) in enumerate([("School", "31"), ("Repositories", "50"), ("Builds & notes", "1")]):
        x = 64 + i * 176
        b.frame("Quick link", f, x, 342, 158, 40, stroke=INK, stroke_w=1)
        b.text(f, x + 14, 354, label, 13, "Medium", INK, line_height=17)
        b.right_text(f, x + 144, 354, count, 12, color=MUTED, family=MONO, line_height=17)

    # SCHOOL
    section_head(b, f, 444, "School", "School archive →", size=36)
    b.text(f, 64, 506, "Coursework and vocational labs from SMK Negeri 3 Jepara, grouped by class and subject.", 14, "Regular", MUTED, line_height=21)
    rows = [
        ("X", "Kelas X", "4 projects", "DASAR TEKNIK JARINGAN KOMPUTER · INFORMATIKA"),
        ("XI", "Kelas XI", "3 projects", "ENGLISH · SEJARAH INDONESIA"),
        ("XII", "Kelas XII", "20 projects", "ADMINISTRASI SISTEM JARINGAN · BAHASA JAWA · BAHASA JEPANG · ENGLISH · +3"),
    ]
    for i, (roman, title, count, subjects) in enumerate(rows):
        y = 548 + i * 76
        b.line(f, 64, y, 1312, 1, INK if i == 0 else RULE)
        b.text(f, 88, y + 14, roman, 40, "Bold", "#B9BCB4", ls=-2, line_height=44)
        b.text(f, 200, y + 16, title, 18, "SemiBold", INK, line_height=22)
        b.text(f, 200 + est_w(title, 18) + 14, y + 20, count, 13, "Regular", MUTED, family=MONO, line_height=17)
        b.text(f, 200, y + 44, subjects, 12, "Regular", MUTED, line_height=16)
        b.right_text(f, 1352, y + 24, "↗", 20, color=INK, line_height=24)
    b.line(f, 64, 776, 1312, 1, INK)
    # PKL strip
    image_frame(b, f, "IMG_pkl_strip", 64, 800, 190, 122, "pkl3.jpg")
    b.text(f, 286, 800, "Kelas XII · 4 catatan", 12, "Regular", MUTED, family=MONO, line_height=16)
    b.text(f, 286, 826, "Jurnal Kegiatan PKL", 25, "Bold", INK, ls=-1.5, line_height=30)
    b.text(f, 286, 866, "Catatan mingguan kegiatan lapangan, instalasi, dan pembelajaran teknis selama Praktik Kerja Lapangan.", 14, "Regular", MUTED, line_height=21)
    b.text(f, 1190, 846, "Lihat jurnal →", 14, "SemiBold", INK, line_height=19)
    b.line(f, 64, 942, 1312, 1, INK)

    # REPOSITORIES
    section_head(b, f, 980, "Repositories", "GitHub ↗    GitLab ↗", size=36)
    b.wrap(f, 64, 1042, "Kernels, Android tooling, IoT firmware, and web apps. Metadata is synced from GitHub and GitLab, so languages, releases, stars, and topics stay current.", 680, size=14, color=MUTED, line_height=23)
    b.line(f, 64, 1118, 1312, 1, INK)
    for i, (num, label) in enumerate([("50", "repositories"), ("2", "stars"), ("7", "forks"), ("46", "languages")]):
        x = 64 + i * 328
        if i > 0:
            b.vline(f, x - 20, 1136, 64, 1, RULE)
        b.text(f, x, 1134, num, 44, "Bold", INK, ls=-2, line_height=48)
        b.text(f, x, 1184, label, 12, "Regular", MUTED, family=MONO, line_height=16)
    b.line(f, 64, 1216, 1312, 1, RULE)
    b.text(f, 64, 1234, "Language mix", 13, "Medium", INK, line_height=17)
    b.right_text(f, 1376, 1234, "Synced 12h ago · GitHub since 2023", 12, color=MUTED, family=MONO, line_height=17)
    # segmented bar
    cx = 64
    segs = [(0.594, "#57534E"), (0.206, "#8B5CF6"), (0.078, "#EAB308"), (0.051, "#65A30D"), (0.039, "#2563EB"), (0.032, "#94A3B8")]
    for frac, col in segs:
        w = 1312 * frac
        b.frame("Lang segment", f, cx, 1262, w, 8, bg=col)
        cx += w
    b.text(f, 64, 1280, "● C 59.4%   ● Assembly 20.6%   ● Makefile 7.8%   ● Shell 5.1%   ● Python 3.9%   ● Other 3.2%", 11.5, "Regular", MUTED, family=MONO, line_height=15)
    # controls
    sf = b.frame("Search", f, 64, 1324, 360, 44, stroke=INK, stroke_w=1)
    b.text(sf, 84, 1337, "Search repositories...", 13, "Regular", MUTED, family=MONO, line_height=17)
    so = b.frame("Sort", f, 1208, 1324, 168, 44, stroke=INK, stroke_w=1)
    b.text(so, 1224, 1337, "⇅ Latest update", 13, "Medium", INK, family=MONO, line_height=17)
    # language filters as underlined links
    filters = [("All", "50", True), ("GitHub", "28", False), ("GitLab", "22", False)]
    fx = 64
    for label, count, active in filters:
        b.text(f, fx, 1390, f"{label} {count}", 13, "SemiBold" if active else "Medium", INK if active else MUTED, line_height=17)
        w = est_w(f"{label} {count}", 13)
        if active:
            b.frame("Filter underline", f, fx, 1412, w, 2, bg=COBALT)
        fx += w + 28
    # repo table rows
    repos = [
        ("EsTehAnget-Release", "EsTehAnget Kernel releases for Xiaomi Redmi 10 2022 (selene) - MT6768", "Shell", "0", "0"),
        ("reboisasi", "Environmental conservation web application for tracking reforestation campaigns, tree growth milestones, and community volunteer contributions.", "JavaScript", "0", "0"),
        ("kernel-ci-kit", "Reusable GitHub Actions CI/CD toolkit for Android kernel compilation with ccache, AnyKernel3 packaging, and Telegram notifications.", "Shell", "0", "0"),
        ("spoof-fierce", "Low-level Android Zygisk module for per-application device model spoofing and high FPS unlocking with interactive WebUI.", "C++", "0", "0"),
        ("FetchVid", "High-speed desktop video downloader for Instagram Reels, TikTok, and YouTube Shorts built with Go, Wails, and modern UI.", "Go", "0", "0"),
        ("kasirin_aja", "Web-based Point of Sale (POS) and inventory management system built with Laravel and MySQL for small retail business operations.", "Blade", "0", "0"),
    ]
    for i, (name, desc, lang, stars, forks) in enumerate(repos):
        y = 1444 + i * 90
        b.line(f, 64, y, 1312, 1, INK if i == 0 else RULE)
        b.text(f, 64, y + 20, name, 15, "SemiBold", INK, family=MONO, ls=-1, line_height=20)
        b.wrap(f, 368, y + 16, desc, 560, size=13, color=MUTED, line_height=19, max_lines=2)
        b.text(f, 1000, y + 22, lang, 12, "Regular", MUTED, family=MONO, line_height=16)
        b.text(f, 1158, y + 22, f"★ {stars}   ⑂ {forks}", 12, "Regular", MUTED, family=MONO, line_height=16)
        b.right_text(f, 1376, y + 20, "↗", 18, color=INK, line_height=22)
    b.line(f, 64, 1984, 1312, 1, INK)
    b.frame("Show more", f, 64, 2004, 188, 40, stroke=INK, stroke_w=1)
    b.center_text(f, 158, 2015, "Show 41 more   9/50", 13, "Medium", INK, family=MONO, line_height=17)

    # BUILDS & NOTES
    section_head(b, f, 2092, "Builds & notes", "1 project", size=36)
    b.text(f, 64, 2154, "Local builds, experiments, and writeups shared on Telegram.", 14, "Regular", MUTED, line_height=21)
    image_frame(b, f, "IMG_coloros", 64, 2192, 420, 236, "coloros.jpg")
    b.text(f, 520, 2196, "Telegram · Android 16", 12, "Regular", MUTED, family=MONO, line_height=16)
    b.text(f, 520, 2224, "ColorOS 16.0.10.500 CN - Selene", 28, "Bold", INK, ls=-2, line_height=33)
    b.wrap(f, 520, 2270, "ColorOS 16.0.10.500 CN port for Xiaomi Redmi 10 (selene) with build mirrors, notes, screenshots, and changelogs.", 520, size=14, color=MUTED, line_height=22)
    b.text(f, 520, 2340, "Open project →", 14, "SemiBold", INK, line_height=18)
    return f


def build_mobile(b):
    f = b.frame("03 - Mobile Home", 1, 0, 0, 393, 1880, bg=PAPER, clip=True)
    b.vline(f, 20, 56, 1800, 1, RULE)
    b.vline(f, 373, 56, 1800, 1, RULE)
    b.frame("Link square", f, 20, 21, 8, 8, bg=COBALT)
    b.text(f, 36, 15, "naidrahiqa", 16, "Bold", INK, ls=-3, line_height=21)
    b.frame("Theme", f, 307, 17, 16, 16, stroke=INK, stroke_w=1.2)
    b.frame("Theme inner", f, 312, 22, 7, 7, bg=INK)
    b.frame("Menu", f, 337, 15, 36, 26, stroke=INK, stroke_w=1.2)
    for i in range(3):
        b.line(f, 344, 21 + i * 5, 20, 1.5, INK)
    b.line(f, 20, 54, 353, 1.5, INK)

    b.text(f, 20, 96, "Faqih Ardian", 52, "Bold", INK, ls=-4, line_height=48)
    b.text(f, 20, 144, "Syah", 52, "Bold", COBALT, ls=-4, line_height=48)
    button(b, f, 20, 226, 168, 44, "Explore work →", "ink")
    button(b, f, 200, 226, 144, 44, "Get in touch", "outline")
    stats = [("50", "repositories", 300), ("31", "school projects", 354), ("15", "certificates", 408)]
    for i, (num, label, y) in enumerate(stats):
        if i > 0:
            b.line(f, 20, y - 12, 353, 1, RULE)
        b.text(f, 20, y, num, 34, "Bold", INK, ls=-1.5, line_height=38)
        b.right_text(f, 373, y + 18, label, 12, color=MUTED, family=MONO, line_height=15)
    b.line(f, 20, 474, 353, 1.5, INK)
    specs = [
        ("Based in", "Jepara, Indonesia"),
        ("Focus", "Kernel, IoT, security"),
        ("Stack", "C, Linux, TypeScript"),
        ("Status", "Open to collaborate"),
    ]
    for i, (k, v) in enumerate(specs):
        x = 20 + (i % 2) * 186
        y = 492 + (i // 2) * 58
        b.text(f, x, y, k, 11, "Regular", MUTED, family=MONO, line_height=14)
        b.text(f, x, y + 20, v, 13, "SemiBold", INK, line_height=17)
    b.line(f, 20, 598, 353, 1.5, INK)

    # About compact
    b.text(f, 20, 640, "About", 34, "Bold", INK, ls=-2.5, line_height=38)
    b.line(f, 20, 686, 353, 1, RULE)
    image_frame(b, f, "IMG_mobile_profile", 20, 706, 108, 136, "profile.jpg")
    b.wrap(
        f,
        148,
        706,
        "Hi, I'm Faqih Ardian Syah (just 'Faqih' is fine!). I'm a Network & Computer Engineering (TKJ) student from Jepara, Indonesia, with a deep fascination for low-level systems, networking, and cybersecurity.",
        225,
        size=13,
        color=MUTED,
        line_height=21,
    )
    b.wrap(
        f,
        20,
        868,
        "My daily routine revolves around building functional systems, breaking things to see how they tick, and documenting the journey.",
        353,
        size=13,
        color=MUTED,
        line_height=21,
    )

    # Stack compact
    b.text(f, 20, 974, "Stack", 34, "Bold", INK, ls=-2.5, line_height=38)
    b.line(f, 20, 1020, 353, 1, RULE)
    tech = [("C", "Kernel & system dev"), ("Linux", "Daily driver & kernel"), ("Python", "Tooling & exploit dev"), ("TypeScript", "Modern fullstack"), ("Next.js", "App router & SSR"), ("Go", "Daemons & network tools")]
    for i, (name, desc) in enumerate(tech):
        col = i % 2
        row = i // 2
        x = 20 + col * 186
        y = 1036 + row * 58
        b.line(f, x, y, 168, 1, RULE)
        b.text(f, x, y + 10, name, 14, "SemiBold", INK, line_height=18)
        b.text(f, x, y + 29, desc, 11.5, "Regular", MUTED, line_height=15)

    # Selected work mobile
    b.text(f, 20, 1244, "Selected work", 34, "Bold", INK, ls=-2.5, line_height=38)
    b.right_text(f, 373, 1258, "All →", 13, color=MUTED, style="Medium", line_height=16)
    b.line(f, 20, 1290, 353, 1, INK)
    image_frame(b, f, "IMG_mobile_osint", 20, 1312, 353, 198, "osint.png")
    b.frame("Mobile feature cobalt", f, 20, 1510, 353, 290, bg=COBALT)
    b.text(f, 44, 1534, "Keamanan Jaringan", 11, "Regular", OFF, family=MONO, line_height=15)
    b.wrap(f, 44, 1560, "Investigasi OSINT & Analisis Ancaman Phishing", 300, size=22, color=OFF, line_height=26, style="Bold", ls=-1.2, max_lines=3)
    b.wrap(
        f,
        44,
        1660,
        "Praktik investigasi sumber terbuka (OSINT) untuk mendeteksi domain tiruan, analisis header email palsu, dan mitigasi phishing.",
        300,
        size=13,
        color="#DDE3FF",
        line_height=20,
        max_lines=3,
    )
    b.text(f, 44, 1756, "Open project →", 14, "SemiBold", OFF, line_height=18)
    b.line(f, 44, 1780, 100, 2, OFF)
    return f


def build_direction(b):
    f = b.frame("04 - Design Direction", 1, 0, 0, 1200, 980, bg=PAPER, clip=True)
    b.text(f, 56, 46, "Design direction", 40, "Bold", INK, ls=-3, line_height=46)
    b.wrap(f, 56, 104, "Reading this as: developer portfolio for teachers, recruiters, and peers, with a field-manual / print-index language, leaning toward Inter Tight + IBM Plex Mono, ruled grids, 0px corners, real imagery, and one cobalt accent.", 1088, size=15, color=MUTED, line_height=23)
    b.line(f, 56, 176, 1088, 1.5, INK)

    # color
    b.text(f, 56, 202, "Color", 14, "SemiBold", INK, line_height=18)
    sw = [("Paper", PAPER, INK), ("Ink", INK, OFF), ("Cobalt", COBALT, OFF), ("Muted", MUTED, OFF), ("Rule", RULE, INK), ("Alt", PAPER_ALT, INK)]
    for i, (name, col, tc) in enumerate(sw):
        x = 56 + i * 182
        b.frame("Swatch", f, x, 234, 164, 84, bg=col, stroke=INK if col in (PAPER, PAPER_ALT) else None, stroke_w=1)
        b.text(f, x, 328, name, 13, "SemiBold", INK, line_height=17)
        b.text(f, x, 346, col, 11, "Regular", MUTED, family=MONO, line_height=15)

    # type
    b.text(f, 56, 402, "Type", 14, "SemiBold", INK, line_height=18)
    b.text(f, 56, 434, "Faqih Ardian", 64, "Bold", INK, ls=-4.5, line_height=64)
    b.text(f, 56, 502, "Inter Tight Bold · display, tight tracking", 12, "Regular", MUTED, family=MONO, line_height=16)
    b.wrap(f, 56, 540, "Hi, I'm Faqih Ardian Syah (just 'Faqih' is fine!). I'm a Network & Computer Engineering (TKJ) student from Jepara, Indonesia.", 520, size=16, color=INK, line_height=26)
    b.text(f, 56, 626, "Inter Tight Regular / Medium · body", 12, "Regular", MUTED, family=MONO, line_height=16)
    b.text(f, 56, 668, "android-kernel-xiaomi-mt6768-k419", 14, "SemiBold", INK, family=MONO, ls=-1, line_height=19)
    b.text(f, 56, 694, "IBM Plex Mono · data, labels, repo names", 12, "Regular", MUTED, family=MONO, line_height=16)

    # layout notes right column
    b.text(f, 656, 402, "Grid & material", 14, "SemiBold", INK, line_height=18)
    rules = [
        "1440 canvas · 64px margins · 12-column grid · 1px ink rules.",
        "0px radius everywhere. Rectangular controls, no pill UI, no floating cards.",
        "No gradients, glows, blobs, or fake illustrations. One solid cobalt accent (#1F3FD8).",
        "Real project covers, profile photo, and journal photography inside plain frames.",
        "Density moderate: generous section space, but information sits on a visible grid.",
        "Motion: subtle 12px fade on reveal, instant invert on buttons; reduced motion respected.",
    ]
    ry = 436
    for rule in rules:
        b.frame("Bullet", f, 656, ry + 7, 5, 5, bg=COBALT)
        b.wrap(f, 676, ry, rule, 468, size=14, color=MUTED, line_height=22)
        ry += 48

    # component strip
    b.line(f, 56, 760, 1088, 1, INK)
    b.text(f, 56, 784, "Controls", 14, "SemiBold", INK, line_height=18)
    button(b, f, 56, 820, 170, 44, "Explore work →", "ink")
    button(b, f, 242, 820, 154, 44, "Get in touch", "outline")
    b.frame("Cobalt block", f, 412, 820, 220, 44, bg=COBALT)
    b.center_text(f, 522, 832, "Open project →", 14, "SemiBold", OFF, line_height=19)
    b.frame("Input", f, 648, 820, 280, 44, stroke=INK, stroke_w=1)
    b.text(f, 664, 833, "Search repositories...", 13, "Regular", MUTED, family=MONO, line_height=17)
    b.text(f, 956, 828, "0px radius / 1px ink stroke", 11.5, "Regular", MUTED, family=MONO, line_height=15)
    return f


def main():
    b = Board()
    f1 = build_home(b)
    f2 = build_projects(b)
    f3 = build_mobile(b)
    f4 = build_direction(b)
    b.move_frame(f1, 0, 0)
    b.move_frame(f2, 1520, 0)
    b.move_frame(f3, 3040, 0)
    b.move_frame(f4, 0, 4240)

    doc = {
        "comments": [],
        "current_page": 1,
        "document_colors": [],
        "format": "figcraft",
        "imageIndex": [],
        "name": "Naidrahiqa Field Manual",
        "next_id": b.next_id,
        "nodes": b.nodes,
        "pages": [1],
        "styles": [],
        "variables": {"collections": [], "variables": []},
        "version": 1,
    }
    WORK_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    json_path = WORK_DIR / "naidrahiqa-field-manual.json"
    fig_path = OUT_DIR / "naidrahiqa-field-manual.figcraft"
    json_path.write_text(json.dumps(doc))
    (WORK_DIR / "images.json").write_text(json.dumps({str(k): v for k, v in b.images.items()}))
    res = subprocess.run(["figcraft-cli", "convert", str(json_path), str(fig_path)], capture_output=True, text=True)
    if res.returncode != 0:
        print("convert failed:", res.stderr)
        raise SystemExit(res.returncode)
    print(f"Created {fig_path} with {len(b.nodes)} nodes, {len(b.images)} image slots")
    subprocess.run(["figcraft-cli", "info", str(fig_path)])
    print(json.dumps({str(k): v["path"] for k, v in b.images.items()}, indent=2))


if __name__ == "__main__":
    main()
