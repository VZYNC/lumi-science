from pathlib import Path
from textwrap import wrap

from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas


OUTPUT = Path(__file__).resolve().parents[1] / 'output' / 'pdf' / 'Lumi-Round-2-Pitch.pdf'
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
pdf = canvas.Canvas(str(OUTPUT), pagesize=(960, 540))
pdf.setTitle('Lumi | Build for Bharat Round 2')
pdf.setAuthor('Shyamkumar M')

DARK = '#142421'
PAPER = '#F5F4E6'
ACCENT = '#F2EC8D'
INK = '#192D26'
MUTED = '#466459'


def label(x, y, value, size=24, color=INK, bold=False):
    pdf.setFillColor(HexColor(color))
    pdf.setFont('Helvetica-Bold' if bold else 'Helvetica', size)
    pdf.drawString(x, y, value)


def body(x, y, value, width=52, size=22, color=INK):
    for line in wrap(value, width=width, break_long_words=False):
        label(x, y, line, size, color)
        y -= size * 1.38


def background(color):
    pdf.setFillColor(HexColor(color))
    pdf.rect(0, 0, 960, 540, fill=1, stroke=0)


def rule(y):
    pdf.setStrokeColor(HexColor('#C3D0B9'))
    pdf.line(58, y, 902, y)


def slide(title):
    background(PAPER)
    label(58, 456, title, 39, bold=True)
    rule(423)


background(DARK)
label(59, 448, 'BUILD FOR BHARAT / INCLUSIVE EDUCATION', 16, ACCENT, True)
label(55, 313, 'Lumi', 110, ACCENT, True)
label(59, 246, 'Voice-first science in Tamil and English', 32, '#F5F4E6')
body(59, 164, 'Students explain everyday science aloud. Lumi listens, asks a follow-up, and checks what they understood.', 49, 23, '#DFE9CA')
label(59, 52, 'Shyamkumar M', 17, '#DFE9CA')
pdf.setFillColor(HexColor('#5E815A'))
pdf.ellipse(704, 245, 766, 289, fill=1, stroke=0)
pdf.ellipse(796, 245, 858, 289, fill=1, stroke=0)
pdf.setFillColor(HexColor(ACCENT))
pdf.ellipse(750, 194, 811, 295, fill=1, stroke=0)
pdf.setFillColor(HexColor('#DFE9CA'))
pdf.ellipse(746, 268, 815, 322, fill=1, stroke=0)
pdf.setFillColor(HexColor(DARK))
pdf.circle(768, 295, 4, fill=1, stroke=0)
pdf.circle(793, 295, 4, fill=1, stroke=0)
pdf.showPage()

slide('A science doubt at homework time')
label(58, 355, 'Who', 23, MUTED, True)
body(58, 310, 'Tamil-medium school students, especially first-generation learners who may have limited help with homework.', 37)
label(505, 355, 'Where and when', 23, MUTED, True)
body(505, 310, 'At home during homework and revision, potentially several evenings a week, often on a shared family phone.', 35)
rule(160)
body(58, 113, 'A student can repeat the word evaporation and still wonder where the water goes when clothes dry.', 76, 23)
pdf.showPage()

slide('One spoken lesson on evaporation')
for x, title, text in [
    (58, 'Predict', 'Lumi asks whether wet clothes can dry in the shade. The student explains their guess in Tamil.'),
    (352, 'Explain', 'If the student says sunlight is required, Lumi asks about a wet towel drying indoors under a fan.'),
    (649, 'Apply', 'The student explains where the water goes when an indoor wet floor dries. Lumi tracks whether a hint helped.'),
]:
    label(x, 338, title, 25, MUTED, True)
    body(x, 284, text, 24, 21)
rule(130)
body(58, 90, 'The student’s explanation determines the next prompt. Unclear speech triggers a retry.', 85, 19)
pdf.showPage()

slide('What the prototype depends on')
for y, title, text in [
    (353, 'Speech recognition', 'Whisper Tiny uses the device for inference. The first download needs internet access. There is no per-answer AI API charge.'),
    (253, 'Lesson and audio', 'Bundled Tamil and English audio and local lesson rules work without API keys. Students can review misheard words before submitting.'),
    (153, 'If a service fails', 'If model delivery becomes unreliable or costly, we can host the public model files ourselves. Students can type an answer or opt into browser speech when available.'),
]:
    label(58, y, title, 23, MUTED, True)
    body(340, y, text, 53, 20)
pdf.showPage()

slide('Launch with two classrooms')
label(58, 339, '60 students', 39, MUTED, True)
body(58, 293, 'A proposed teacher-led pilot across two grade levels in Tamil Nadu. Start with the evaporation lesson on shared phones.', 37)
label(497, 339, '+20 percentage points', 32, MUTED, True)
body(497, 293, 'Pilot target for improvement in unaided explanations of a new example. Compare teacher-scored answers before, after and one week later.', 36)
rule(139)
body(58, 101, 'Main risk is uneven recognition across accents and Tamil-English speech. Track retries and review misunderstood answers with teachers before adding topics.', 89, 19)
pdf.showPage()

slide('Reach students through their teachers')
for y, title, text in [
    (351, 'First classrooms', 'Ask two Tamil-medium government-school teachers to run a short in-class trial and share the lesson link for homework.'),
    (253, 'Next 10 schools', 'If the pilot shows better explanations, use teacher referrals to reach ten schools. Two rooms of 30 students per school would reach roughly 600 learners.'),
    (155, 'Expand lessons', 'Improve recognition and wording from teacher feedback. Introduce the shadows and sound lessons, then review new topics with teachers.'),
]:
    label(58, y, title, 23, MUTED, True)
    body(325, y, text, 55, 20)
pdf.showPage()
pdf.save()
