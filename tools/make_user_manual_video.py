#!/usr/bin/env python3
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1280, 720
FPS = 12
OUT_DIR = Path("/tmp/nav-manual-frames")
FONT = "/tmp/video-tools/fonts/NotoSansSC.otf"

INK = (28, 25, 21)
MUTED = (107, 100, 89)
PAPER = (244, 239, 230)
CARD = (255, 250, 243)
LINE = (228, 217, 200)
PRIMARY = (21, 101, 192)
WHITE = (255, 255, 255)
GOLD = (255, 229, 102)
HIT = (198, 40, 40)
WEATHER_BG = (13, 74, 168)
DARK_PAPER = (21, 19, 17)
DARK_CARD = (34, 30, 25)
DARK_INK = (244, 239, 230)


def font(size, bold=False):
    return ImageFont.truetype(FONT, size)


def rounded(draw, box, r, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def text(draw, xy, s, size=18, fill=INK, anchor="lt"):
    draw.text(xy, s, font=font(size), fill=fill, anchor=anchor)


def wrap(draw, s, size, max_w):
    f = font(size)
    lines, cur = [], ""
    for ch in s:
        trial = cur + ch
        if f.getlength(trial) <= max_w:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = ch
    if cur:
        lines.append(cur)
    return lines or [""]


def gradient(img, c1, c2):
    overlay = Image.new("RGB", img.size, c1)
    top = Image.new("RGB", img.size, c2)
    mask = Image.linear_gradient("L").resize(img.size)
    return Image.composite(overlay, top, mask)


def caption_bar(img, title, body, step, total=16):
    d = ImageDraw.Draw(img, "RGBA")
    d.rounded_rectangle((36, 590, 1244, 692), 18, fill=(28, 25, 21, 230))
    d.rounded_rectangle((52, 608, 128, 640), 8, fill=PRIMARY)
    text(d, (90, 624), f"{step:02d}", 16, WHITE, "mm")
    text(d, (146, 624), title, 22, WHITE, "lm")
    lines = wrap(d, body, 16, 1080)
    y = 648
    for line in lines[:2]:
        text(d, (146, y), line, 16, (230, 222, 208), "lt")
        y += 22
    return img


def bg(dark=False):
    img = Image.new("RGBA", (W, H), (* (DARK_PAPER if dark else PAPER), 255))
    d = ImageDraw.Draw(img, "RGBA")
    if dark:
        d.ellipse((-180, -220, 520, 280), fill=(58, 42, 22, 90))
        d.ellipse((820, -160, 1480, 360), fill=(27, 42, 36, 90))
    else:
        d.ellipse((-180, -220, 520, 280), fill=(247, 227, 196, 140))
        d.ellipse((820, -160, 1480, 360), fill=(220, 232, 223, 120))
    return img, d


def icon_btn(d, x, y, glyph, badge=None, weather=False):
    if weather:
        rounded(d, (x, y, x + 86, y + 42), 21, WEATHER_BG)
        text(d, (x + 22, y + 21), "晴", 13, WHITE, "mm")
        text(d, (x + 62, y + 21), "18°", 15, GOLD, "mm")
        return
    rounded(d, (x, y, x + 42, y + 42), 21, CARD, LINE)
    text(d, (x + 21, y + 21), glyph, 16, MUTED, "mm")
    if badge is not None:
        d.ellipse((x + 26, y - 4, x + 46, y + 16), fill=PRIMARY)
        text(d, (x + 36, y + 6), str(badge), 11, WHITE, "mm")


def header(d, search="搜索书签名称、地址或简介", web=False, engine="百度", query="", highlight=False):
    text(d, (640, 48), "PERSONAL START", 12, MUTED, "mm")
    text(d, (640, 92), "我的导航", 40, INK, "mm")
    text(d, (640, 132), "三个分类，收藏常用站点。数据保存在本地。", 16, MUTED, "mm")
    icon_btn(d, 980, 24, "待", 2)
    icon_btn(d, 1032, 24, "灯")
    icon_btn(d, 1084, 24, "历")
    icon_btn(d, 1136, 24, "", weather=True)
    if web:
        rounded(d, (250, 158, 1030, 210), 28, WHITE, LINE)
        rounded(d, (262, 170, 430, 198), 12, (245, 248, 255), PRIMARY)
        text(d, (346, 184), engine, 14, PRIMARY, "mm")
        text(d, (456, 184), query or "输入关键词搜索", 15, INK if query else MUTED, "lm")
        rounded(d, (880, 168, 1016, 200), 14, PRIMARY)
        text(d, (948, 184), "百度一下" if engine == "百度" else f"{engine}搜索", 13, WHITE, "mm")
        d.ellipse((206, 164, 246, 204), outline=LINE, width=2, fill=CARD)
        text(d, (226, 184), "站", 13, INK, "mm")
    else:
        rounded(d, (320, 158, 960, 210), 28, WHITE, LINE)
        shown = query or search
        fill = HIT if highlight and query else (INK if query else MUTED)
        text(d, (360, 184), shown, 16, fill, "lm")
        d.ellipse((972, 164, 1012, 204), outline=LINE, width=2, fill=CARD)
        text(d, (992, 184), "外", 13, INK, "mm")


def card(d, x, y, title, kicker, items, accent, wide=False):
    w = 320 if not wide else 340
    rounded(d, (x, y, x + w, y + 330), 22, CARD, LINE)
    text(d, (x + 22, y + 18), kicker.upper(), 11, MUTED)
    text(d, (x + 22, y + 42), title, 24, accent)
    rounded(d, (x + w - 148, y + 22, x + w - 86, y + 50), 12, PRIMARY)
    text(d, (x + w - 117, y + 36), "新增", 12, WHITE, "mm")
    rounded(d, (x + w - 78, y + 22, x + w - 18, y + 50), 12, PRIMARY)
    text(d, (x + w - 48, y + 36), "恢复", 12, WHITE, "mm")
    yy = y + 70
    for name, host, desc in items:
        rounded(d, (x + 16, yy, x + w - 16, yy + 78), 14, (255, 252, 247), LINE)
        d.ellipse((x + 28, yy + 16, x + 52, yy + 40), fill=(237, 227, 210))
        text(d, (x + 40, yy + 28), name[0], 12, accent, "mm")
        text(d, (x + 62, yy + 18), name, 16, INK)
        text(d, (x + 62, yy + 40), host, 12, MUTED)
        text(d, (x + 28, yy + 54), desc, 12, MUTED)
        text(d, (x + w - 70, yy + 22), "改", 12, MUTED)
        text(d, (x + w - 42, yy + 22), "删", 12, MUTED)
        yy += 86


def holiday(d):
    rounded(d, (36, 228, 236, 548), 18, CARD, LINE)
    text(d, (56, 246), "UPCOMING", 11, MUTED)
    text(d, (56, 268), "节日提醒", 20, INK)
    rounded(d, (156, 246, 216, 270), 8, PRIMARY)
    text(d, (186, 258), "预览", 11, WHITE, "mm")
    rows = [("中秋", "10月6日", "今天"), ("国庆", "10月1日", "已过"), ("重阳", "10月18日", "10天后")]
    y = 300
    for name, date, count in rows[:3]:
        rounded(d, (50, y, 222, y + 64), 12, (255, 248, 236), LINE)
        text(d, (64, y + 14), name, 16, INK)
        text(d, (64, y + 36), date, 12, MUTED)
        text(d, (204, y + 32), count, 12, PRIMARY, "rm")
        y += 74


def home(query="", highlight=False, web=False, engine="百度", webq="", dark=False):
    img, d = bg(dark)
    header(d, query=query, highlight=highlight, web=web, engine=engine)
    holiday(d)
    card(d, 252, 228, "工作", "Daily tools",
         [("GitHub", "github.com", "代码托管与协作"), ("Notion", "notion.so", "笔记与项目管理")], (107, 78, 46))
    card(d, 590, 228, "学习", "Keep reading",
         [("MDN", "developer.mozilla.org", "Web 开发参考文档"), ("Stack Overflow", "stackoverflow.com", "编程问答社区")], (53, 92, 74))
    card(d, 928, 228, "生活", "Off hours",
         [("Bilibili", "bilibili.com", "视频与兴趣内容"), ("豆瓣", "douban.com", "书影音与社区")], (74, 79, 120))
    return img


def dialog_frame(title, fields, actions=("取消", "保存"), note="", danger=False):
    img, d = bg()
    header(d)
    holiday(d)
    card(d, 256, 228, "工作", "Daily tools",
         [("GitHub", "github.com", "代码托管与协作"), ("Notion", "notion.so", "笔记与项目管理")], (107, 78, 46))
    d.rectangle((0, 0, W, H), fill=(28, 25, 21, 70))
    rounded(d, (390, 150, 890, 560), 20, CARD)
    text(d, (430, 176), title, 24, INK)
    y = 230
    for label, value, hint in fields:
        text(d, (430, y), label, 13, MUTED)
        rounded(d, (430, y + 22, 850, y + 58), 10, WHITE, LINE)
        text(d, (446, y + 40), value or hint, 15, INK if value else MUTED, "lm")
        y += 78
    if note:
        text(d, (430, y - 10), note, 14, HIT)
    ax = 560
    for i, act in enumerate(actions):
        fill = (139, 58, 47) if danger and i == 1 else (PRIMARY if i == 1 else CARD)
        ink = WHITE if i == 1 or danger else MUTED
        outline = None if i == 1 else LINE
        rounded(d, (ax, 500, ax + 130, 536), 14, fill, outline)
        text(d, (ax + 65, 518), act, 14, ink, "mm")
        ax += 150
    return img


def suggest_dialog():
    img = dialog_frame("新增书签", [
        ("名称", "github", "例如：MDN"),
        ("地址", "", "https://"),
        ("简介", "", "一句话说明这个站点"),
    ])
    d = ImageDraw.Draw(img)
    rounded(d, (430, 288, 850, 400), 10, WHITE, PRIMARY)
    for i, name in enumerate(["GitHub", "GitLab", "Gitee"]):
        y = 296 + i * 32
        text(d, (450, y + 12), name, 15, INK, "lm")
        if i == 0:
            d.rectangle((430, y, 850, y + 32), fill=(232, 242, 255))
            text(d, (450, y + 12), name, 15, PRIMARY, "lm")
    return img


def search_results():
    img, d = bg()
    header(d, query="gh", highlight=True)
    holiday(d)
    rounded(d, (320, 220, 960, 360), 16, CARD, LINE)
    text(d, (360, 248), "工作", 12, MUTED)
    text(d, (360, 278), "GitHub", 18, HIT)
    text(d, (430, 280), "  github.com", 14, MUTED)
    text(d, (360, 312), "代码托管与协作", 14, MUTED)
    text(d, (640, 400), "拼音全拼、首字母都能搜到，命中文字红色高亮。", 16, MUTED, "mm")
    return img


def engine_menu():
    img, d = bg()
    header(d, web=True, engine="百度")
    engines = ["百度", "必应", "360搜索", "搜狗", "夸克", "神马", "头条搜索", "微信搜一搜"]
    rounded(d, (262, 214, 470, 500), 12, WHITE, LINE)
    for i, name in enumerate(engines):
        y = 222 + i * 34
        if i == 0:
            d.rectangle((270, y, 462, y + 30), fill=(232, 242, 255))
        text(d, (366, y + 15), name, 14, PRIMARY if i == 0 else INK, "mm")
    return img


def weather_dialog():
    img, d = bg()
    header(d)
    d.rectangle((0, 0, W, H), fill=(8, 28, 72, 90))
    rounded(d, (410, 90, 870, 620), 20, WEATHER_BG)
    rounded(d, (440, 118, 840, 154), 12, (18, 90, 180))
    text(d, (460, 136), "北京", 15, WHITE, "lm")
    for i, city in enumerate(["北京", "上海", "广州", "深圳", "杭州"]):
        x = 440 + i * 80
        rounded(d, (x, 168, x + 70, 194), 10, (32, 110, 200))
        text(d, (x + 35, 181), city, 12, WHITE, "mm")
    text(d, (640, 230), "北京 晴 18°", 26, WHITE, "mm")
    days = [("今天", "18° / 7°", "晴"), ("周五", "16° / 6°", "多云"), ("周六", "14° / 5°", "小雨"),
            ("周日", "13° / 4°", "阴"), ("周一", "15° / 6°", "晴"), ("周二", "17° / 7°", "多云"), ("周三", "16° / 6°", "晴")]
    y = 270
    for day, temp, sky in days:
        rounded(d, (450, y, 830, y + 36), 8, (21, 96, 186))
        text(d, (470, y + 18), day, 14, WHITE, "lm")
        text(d, (620, y + 18), sky, 14, WHITE, "mm")
        text(d, (800, y + 18), temp, 14, GOLD, "rm")
        y += 42
    return img


def holiday_preview():
    img, d = bg()
    header(d)
    holiday(d)
    d.rectangle((0, 0, W, H), fill=(28, 25, 21, 70))
    rounded(d, (360, 80, 920, 620), 20, CARD)
    text(d, (400, 108), "未来三年节日", 24, INK)
    rows = [
        ("中秋", "2026年10月6日 星期二 今天", "月圆人团圆"),
        ("重阳", "2026年10月18日 星期日 12天后", "登高赏菊"),
        ("冬至", "2026年12月22日 星期二 75天后", "数九开始"),
        ("春节", "2027年2月6日 星期六 121天后", "农历新年"),
        ("清明", "2027年4月5日 星期一 179天后", "踏青祭祖"),
        ("端午", "2027年6月9日 星期三 244天后", "龙舟粽香"),
    ]
    y = 160
    for name, date, desc in rows:
        rounded(d, (400, y, 880, y + 64), 12, (255, 248, 236), LINE)
        text(d, (420, y + 12), name, 16, INK)
        text(d, (420, y + 36), date, 12, MUTED)
        text(d, (860, y + 32), desc, 12, PRIMARY, "rm")
        y += 72
    return img


def calendar_view(selected=True, form=False, detail=True, status="pending"):
    img, d = bg()
    header(d)
    d.rectangle((0, 0, W, H), fill=(28, 25, 21, 70))
    rounded(d, (250, 60, 1030, 660), 20, CARD)
    text(d, (640, 92), "‹   2026年10月   ›", 22, INK, "mm")
    text(d, (640, 122), "单击查看当天，连点两次可新建闹钟 / 播报", 13, MUTED, "mm")
    weeks = ["一", "二", "三", "四", "五", "六", "日"]
    for i, w in enumerate(weeks):
        text(d, (310 + i * 96, 156), w, 13, MUTED, "mm")
    # Oct 2026 starts Thursday
    start = 3
    day = 1
    today = 8
    for r in range(5):
        for c in range(7):
            idx = r * 7 + c
            x = 262 + c * 96
            y = 176 + r * 58
            if idx < start or day > 31:
                continue
            box = (x, y, x + 88, y + 50)
            fill = CARD
            outline = LINE
            if day == today:
                fill = (232, 242, 255)
                outline = PRIMARY
            if selected and day == 15:
                fill = (21, 101, 192)
            rounded(d, box, 10, fill, outline)
            ink = WHITE if selected and day == 15 else INK
            text(d, (x + 16, y + 10), str(day), 14, ink)
            lunar = ["初一", "寒露", "重阳"][day % 3]
            text(d, (x + 16, y + 28), lunar, 11, GOLD if selected and day == 15 else MUTED)
            if day in (8, 15, 20):
                text(d, (x + 70, y + 12), "·", 18, PRIMARY if not (selected and day == 15) else WHITE, "mm")
            day += 1
    if detail:
        rounded(d, (270, 470, 1010, 548), 12, (247, 242, 232), LINE)
        if status == "pending":
            text(d, (290, 486), "10月15日  星期四  农历九月初五", 14, INK)
            text(d, (290, 512), "09:30  闹钟  晨会提醒    未开始  2时12分后开始", 14, MUTED)
            rounded(d, (820, 500, 890, 528), 10, PRIMARY)
            text(d, (855, 514), "修改", 12, WHITE, "mm")
        elif status == "running":
            text(d, (290, 486), "10月8日  星期四  完成率 0/1（0%）", 14, INK)
            text(d, (290, 512), "09:00  播报  站会纪要    进行中", 14, MUTED)
            rounded(d, (820, 500, 910, 528), 10, PRIMARY)
            text(d, (865, 514), "已完成", 12, WHITE, "mm")
        else:
            text(d, (290, 486), "10月8日  星期四  完成率 1/1（100%）", 14, INK)
            text(d, (290, 512), "09:00  播报  站会纪要    已完成", 14, (53, 92, 74))
        rounded(d, (270, 560, 430, 596), 12, PRIMARY)
        text(d, (350, 578), "添加日程", 14, WHITE, "mm")
        rounded(d, (900, 560, 1010, 596), 12, CARD, LINE)
        text(d, (955, 578), "关闭", 14, MUTED, "mm")
    if form:
        rounded(d, (760, 140, 1220, 640), 18, (232, 242, 255), PRIMARY)
        text(d, (790, 164), "添加日程", 20, INK)
        fields = [
            ("日期", "2026-10-15"),
            ("开始时间", "09:30"),
            ("类型", "定时闹钟"),
            ("持续时间（分钟）", "3    结束时间：09:33"),
            ("重复遍数", "3"),
            ("标题", "晨会提醒"),
            ("内容", "记得打开会议室"),
        ]
        y = 200
        for label, value in fields:
            text(d, (790, y), label, 12, MUTED)
            text(d, (790, y + 18), value, 14, INK)
            y += 48
        rounded(d, (790, 560, 900, 594), 12, CARD, LINE)
        text(d, (845, 577), "取消", 13, MUTED, "mm")
        rounded(d, (916, 560, 1060, 594), 12, PRIMARY)
        text(d, (988, 577), "保存日程", 13, WHITE, "mm")
    return img


def todo_dialog():
    img, d = bg()
    header(d)
    icon_btn(d, 980, 24, "待", 2)
    d.rectangle((0, 0, W, H), fill=(28, 25, 21, 70))
    rounded(d, (380, 140, 900, 540), 20, CARD)
    text(d, (420, 170), "待办日程", 24, INK)
    text(d, (420, 206), "仅显示还未开始的闹钟和播报", 14, MUTED)
    rows = [
        ("2026-10-15 09:30 闹钟 晨会提醒", "记得打开会议室 · 3遍 · 7天后开始"),
        ("2026-10-20 18:00 播报 下班散步", "绕湖一圈 · 2遍 · 12天后开始"),
    ]
    y = 246
    for title, sub in rows:
        rounded(d, (420, y, 860, y + 78), 12, (247, 242, 232), LINE)
        text(d, (440, y + 16), title, 15, INK)
        text(d, (440, y + 44), sub, 13, MUTED)
        y += 92
    return img


def restore_dialog():
    img = dialog_frame("恢复书签", [], actions=("取消", "恢复所选"))
    d = ImageDraw.Draw(img)
    text(d, (430, 176), "恢复书签", 24, INK)
    text(d, (430, 214), "工作", 14, MUTED)
    rounded(d, (430, 250, 850, 330), 12, (247, 242, 232), LINE)
    d.rectangle((446, 274, 466, 294), outline=PRIMARY, width=2)
    d.line((450, 284, 456, 290, 462, 276), fill=PRIMARY, width=2)
    text(d, (480, 270), "Notion", 16, INK)
    text(d, (480, 296), "notion.so · 笔记与项目管理", 13, MUTED)
    return img


def dark_home():
    img = Image.new("RGBA", (W, H), (*DARK_PAPER, 255))
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse((-180, -220, 520, 280), fill=(58, 42, 22, 110))
    d.ellipse((820, -160, 1480, 360), fill=(27, 42, 36, 110))
    text(d, (640, 48), "PERSONAL START", 12, (196, 182, 162), "mm")
    text(d, (640, 92), "我的导航", 40, DARK_INK, "mm")
    text(d, (640, 132), "三个分类，收藏常用站点。数据保存在本地。", 16, (179, 170, 156), "mm")
    for i, glyph in enumerate(["待", "灯", "历"]):
        x = 980 + i * 52
        rounded(d, (x, 24, x + 42, 66), 21, DARK_CARD, (60, 52, 43))
        text(d, (x + 21, 45), glyph, 16, (196, 182, 162), "mm")
    rounded(d, (1136, 24, 1222, 66), 21, WEATHER_BG)
    text(d, (1158, 45), "晴", 13, WHITE, "mm")
    text(d, (1198, 45), "18°", 15, GOLD, "mm")
    rounded(d, (320, 158, 960, 210), 28, (42, 36, 30), (60, 52, 43))
    text(d, (360, 184), "搜索书签名称、地址或简介", 16, (179, 170, 156), "lm")
    for i, (title, color) in enumerate([("工作", (230, 194, 139)), ("学习", (141, 206, 176)), ("生活", (167, 173, 216))]):
        x = 256 + i * 340
        rounded(d, (x, 240, x + 320, 560), 22, DARK_CARD, (60, 52, 43))
        text(d, (x + 24, 268), title, 24, color)
        text(d, (x + 24, 320), "书签名称前显示网站图标", 14, (179, 170, 156))
        text(d, (x + 24, 350), "卡片过高时内部滚动", 14, (179, 170, 156))
        text(d, (x + 24, 380), "可拖拽排序，含跨分类", 14, (179, 170, 156))
    return img


def local_deploy():
    img, d = bg()
    rounded(d, (160, 90, 1120, 560), 24, CARD, LINE)
    text(d, (200, 130), "数据保存在本地", 32, INK)
    rows = [
        ("书签 / 图标 / 日程", "源码目录 nav.sqlite"),
        ("明暗主题", "浏览器 localStorage · nav-theme"),
        ("天气城市", "浏览器 localStorage · nav-weather-city"),
        ("Windows 启动", "双击 start.bat 或 pythonw.exe 开机自启"),
        ("开机任务", "install-autostart.bat → 任务 PersonalNav，无黑窗口"),
    ]
    y = 200
    for k, v in rows:
        rounded(d, (200, y, 1080, y + 52), 12, (255, 252, 247), LINE)
        text(d, (224, y + 26), k, 16, INK, "lm")
        text(d, (1056, y + 26), v, 15, MUTED, "rm")
        y += 62
    return img


def endcard():
    img, d = bg()
    text(d, (640, 250), "我的导航", 48, INK, "mm")
    text(d, (640, 320), "个人网页导航 · 视频使用手册", 22, MUTED, "mm")
    rounded(d, (470, 370, 810, 430), 18, PRIMARY)
    text(d, (640, 400), "打开 http://127.0.0.1:8000", 18, WHITE, "mm")
    text(d, (640, 470), "书签、搜索、天气、节日、日历、待办，数据都在本机。", 16, MUTED, "mm")
    return img


SCENES = [
    ("开场总览", "先认识首页：居中标题、三张分类卡片、右上角待办 / 灯泡 / 日历 / 天气。", home, 4.5),
    ("三张卡片", "工作、学习、生活三列收藏。名称前有网站图标，卡片过高时内部滚动。", home, 4.2),
    ("新增书签", "点卡片右上角「新增」。名称栏会模糊匹配热门站点，点一下就能带出地址。", suggest_dialog, 5.0),
    ("地址判重", "保存时按网址判重，忽略 www 和末尾斜杠。同一站点不会重复收藏。",
     lambda: dialog_frame("新增书签", [
         ("名称", "GitHub", ""),
         ("地址", "https://www.github.com/", ""),
         ("简介", "代码托管", ""),
     ], note="这个地址已经收藏过了"), 4.8),
    ("删除与恢复", "删除需要确认。删错了点「恢复」，勾选后再放回原来的分类。", restore_dialog, 4.6),
    ("拖拽排序", "按住书签上下拖，也可以拖到另一张卡片，跨分类重新排队。", home, 4.0),
    ("站内搜索", "左侧放大镜搜本页书签。名称、地址、简介，以及拼音全拼 / 首字母都能命中，红色高亮。", search_results, 5.2),
    ("站外搜索", "右侧放大镜切到站外。可切换百度、必应、360、搜狗、夸克、神马、头条、微信搜一搜。", engine_menu, 5.4),
    ("开关灯", "点灯泡切换明暗主题。选择会记在本机浏览器里，下次打开还是这个样子。", dark_home, 4.2),
    ("天气", "右上角蓝底金黄温度是当前城市天气。点开可搜城市、看未来 7 天。", weather_dialog, 5.0),
    ("节日提醒", "左侧列出最近节日。点「预览」能看未来三年的节日清单。", holiday_preview, 4.8),
    ("日历", "日历格子同时显示阳历、农历和节日。单击看当天，连点两次添加日程。", lambda: calendar_view(True, False, True, "pending"), 5.0),
    ("添加日程", "只能添加未来时间。闹钟持续 1–120 分钟，默认 3 分钟；闹钟和播报都能设 1–30 遍。", lambda: calendar_view(True, True, True, "pending"), 5.6),
    ("修改与完成", "未开始的日程可以改。已经开始的可以标「已完成」，当天详情会显示完成率。", lambda: calendar_view(False, False, True, "running"), 5.2),
    ("待办角标", "待办数字是还未开始的日程总数。点开就能看到最近要响的闹钟和播报。", todo_dialog, 4.8),
    ("本地数据", "书签、图标、日程存在 nav.sqlite。Windows 用 install-autostart.bat 开机自启，无黑窗口。", local_deploy, 5.4),
    ("开始使用", "浏览器打开本机地址就能用。这是给你自己的导航页。", endcard, 4.0),
]


def save_scene(idx, title, body, maker, seconds):
    img = maker()
    if img.mode != "RGBA":
        img = img.convert("RGBA")
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    canvas.paste(img, (0, 0))
    canvas = caption_bar(canvas, title, body, idx)
    rgb = canvas.convert("RGB")
    path = OUT_DIR / f"{idx:02d}.jpg"
    rgb.save(path, "JPEG", quality=88)
    return path, seconds


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for p in list(OUT_DIR.glob("*.jpg")) + list(OUT_DIR.glob("*.png")):
        p.unlink()
    concat = []
    for i, (title, body, maker, seconds) in enumerate(SCENES, 1):
        path, dur = save_scene(i, title, body, maker, seconds)
        concat.append((path, dur))
        print(f"scene {i:02d} {title} {dur}s", flush=True)
    list_path = OUT_DIR / "concat.txt"
    lines = []
    for path, dur in concat:
        lines.append(f"file '{path}'")
        lines.append(f"duration {dur}")
    lines.append(f"file '{concat[-1][0]}'")
    list_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("CONCAT", list_path, flush=True)


if __name__ == "__main__":
    main()
