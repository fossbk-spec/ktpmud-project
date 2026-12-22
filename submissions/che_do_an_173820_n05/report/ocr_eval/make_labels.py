"""Tạo 20 ảnh nhãn dinh dưỡng TỔNG HỢP (synthetic) kèm đáp án, để đánh giá OCR.
14 ảnh rõ + 6 ảnh xấu (mờ, nghiêng, tối, nhiễu, độ phân giải thấp, chói)."""
import json, random, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

random.seed(2026)
OUT = 'labels'
os.makedirs(OUT, exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FONT_B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

PRODUCTS = [
    ('Sữa tươi tiệt trùng có đường', 'ml', 180), ('Mì ăn liền vị tôm chua cay', 'g', 75),
    ('Bánh quy bơ', 'g', 30), ('Sữa chua uống men sống', 'ml', 65), ('Ngũ cốc dinh dưỡng', 'g', 25),
    ('Cà phê sữa hòa tan 3in1', 'g', 18), ('Nước tăng lực', 'ml', 250), ('Bánh gạo nướng', 'g', 20),
    ('Sữa đậu nành', 'ml', 200), ('Snack khoai tây vị muối', 'g', 32), ('Trà sữa đóng chai', 'ml', 330),
    ('Bột yến mạch', 'g', 40), ('Phô mai que', 'g', 20), ('Bánh mì sandwich', 'g', 50),
    ('Sữa bột pha sẵn', 'ml', 110), ('Kẹo dẻo trái cây', 'g', 25), ('Xúc xích tiệt trùng', 'g', 35),
    ('Nước ép cam', 'ml', 300), ('Bánh bông lan kem', 'g', 45), ('Hạt điều rang muối', 'g', 30),
]

# kiểu trình bày: (năng lượng, natri, ngôn ngữ, bảng)
STYLES = [
    'vi_list_kcal', 'vi_list_kj_kcal', 'vi_table', 'vi_list_kj_only', 'en_list', 'vi_salt',
    'vi_sodium_g', 'vi_twocol', 'vi_list_kcal', 'vi_table', 'en_list', 'vi_list_kj_kcal',
    'vi_twocol', 'vi_list_kcal', 'vi_table', 'vi_list_kj_only', 'vi_salt', 'en_list', 'vi_list_kcal', 'vi_table',
]
DEGRADE = {14: 'blur', 15: 'rotate', 16: 'dark', 17: 'noise', 18: 'lowres', 19: 'glare'}


def r1(x):
    return round(x, 1)


def make_truth(serving):
    protein = r1(random.uniform(0.5, 12)); fat = r1(random.uniform(0.2, 18))
    carbs = r1(random.uniform(3, 45)); sugar = r1(random.uniform(0.5, min(carbs, 25)))
    kcal = round(protein * 4 + carbs * 4 + fat * 9)
    sodium = random.choice([45, 80, 95, 120, 160, 210, 280, 350, 480, 620, 750, 900])
    sat = r1(fat * random.uniform(0.2, 0.6))
    return dict(calories=kcal, protein=protein, fat=fat, carbs=carbs, sugar=sugar, sodium=sodium,
                servingSize=serving, saturated=sat)


def vn(x):
    """Định dạng số kiểu Việt Nam: dấu phẩy thập phân."""
    s = f'{x:g}' if isinstance(x, float) else str(x)
    return s.replace('.', ',')


def lines_for(style, t, unit):
    kj = round(t['calories'] * 4.184)
    serv = f'{t["servingSize"]} {unit}'
    if style.startswith('en'):
        return ['NUTRITION FACTS', f'Serving size: {serv}', f'Energy {t["calories"]} kcal',
                f'Protein {t["protein"]} g', f'Total Fat {t["fat"]} g', f'Saturated Fat {t["saturated"]} g',
                f'Carbohydrate {t["carbs"]} g', f'Sugars {t["sugar"]} g', f'Sodium {t["sodium"]} mg']
    energy = {
        'vi_list_kj_kcal': f'Năng lượng {kj} kJ / {t["calories"]} kcal',
        'vi_list_kj_only': f'Năng lượng {kj} kJ',
    }.get(style, f'Năng lượng {t["calories"]} kcal')
    sodium_line = f'Natri {t["sodium"]} mg'
    if style == 'vi_sodium_g':
        sodium_line = f'Natri {vn(t["sodium"] / 1000)} g'
    if style == 'vi_salt':
        sodium_line = f'Muối {vn(round(t["sodium"] / 400, 2))} g'
    rows = [f'Khẩu phần: {serv}', energy, f'Chất đạm {vn(t["protein"])} g', f'Chất béo {vn(t["fat"])} g',
            f'Chất béo bão hòa {vn(t["saturated"])} g', f'Carbohydrate {vn(t["carbs"])} g',
            f'Đường {vn(t["sugar"])} g', sodium_line]
    return ['THÔNG TIN DINH DƯỠNG'] + rows


def render(name, lines, style):
    W, pad, lh = 900, 50, 58
    H = pad * 2 + lh * (len(lines) + 1)
    img = Image.new('RGB', (W, H), (252, 252, 248))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT, 34); fb = ImageFont.truetype(FONT_B, 38)
    d.text((pad, pad), name, font=fb, fill=(20, 20, 20))
    y = pad + lh
    d.line((pad, y - 8, W - pad, y - 8), fill=(30, 30, 30), width=3)
    for i, ln in enumerate(lines):
        bold = i == 0
        font = fb if bold else f
        if style in ('vi_table', 'vi_twocol') and not bold and ' ' in ln and any(c.isdigit() for c in ln) and not ln.startswith('Khẩu'):
            label, val = ln.rsplit(' ', 2)[0], ' '.join(ln.rsplit(' ', 2)[1:])
            d.text((pad, y), label, font=font, fill=(20, 20, 20))
            d.text((W * 0.58, y), val, font=font, fill=(20, 20, 20))
            if style == 'vi_twocol':  # cột thứ hai: % giá trị tham chiếu
                d.text((W * 0.80, y), f'{random.randint(1, 30)}%', font=font, fill=(60, 60, 60))
            d.line((pad, y + lh - 10, W - pad, y + lh - 10), fill=(170, 170, 170), width=1)
        else:
            d.text((pad, y), ln, font=font, fill=(20, 20, 20))
        y += lh
    return img


def degrade(img, kind):
    if kind == 'blur':
        return img.filter(ImageFilter.GaussianBlur(2.2))
    if kind == 'rotate':
        return img.rotate(6, expand=True, fillcolor=(235, 235, 235))
    if kind == 'dark':
        return ImageEnhance.Brightness(ImageEnhance.Contrast(img).enhance(0.45)).enhance(0.55)
    if kind == 'noise':
        px = img.load(); w, h = img.size
        for _ in range(int(w * h * 0.06)):
            x, y = random.randrange(w), random.randrange(h)
            v = random.randint(0, 255); px[x, y] = (v, v, v)
        return img
    if kind == 'lowres':
        w, h = img.size
        return img.resize((w // 3, h // 3)).resize((w, h))
    if kind == 'glare':
        over = Image.new('RGB', img.size, (255, 255, 255))
        mask = Image.new('L', img.size, 0); dm = ImageDraw.Draw(mask)
        w, h = img.size; dm.ellipse((w * 0.3, h * 0.2, w * 0.9, h * 0.7), fill=170)
        return Image.composite(over, img, mask.filter(ImageFilter.GaussianBlur(60)))
    return img


truth = []
for i, ((name, unit, serving), style) in enumerate(zip(PRODUCTS, STYLES)):
    t = make_truth(serving)
    img = render(name, lines_for(style, t, unit), style)
    cond = DEGRADE.get(i, 'clean')
    img = degrade(img, cond)
    fn = f'synthetic_{i + 1:02d}.png'
    img.save(os.path.join(OUT, fn))
    truth.append(dict(file=fn, product=name, style=style, condition=cond,
                      **{k: t[k] for k in ('calories', 'protein', 'fat', 'carbs', 'sugar', 'sodium', 'servingSize')}))
json.dump(truth, open('truth.json', 'w'), ensure_ascii=False, indent=1)
print(len(truth), 'labels')
