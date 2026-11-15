// Publicly identified sample notes; these are not uploaded or database records.
export const DEMO_MATERIALS = [
  {
    id: 'demo-microeconomics-lecture-3', isDemo: true, title: 'Introduction to Microeconomics — Lecture 3', titleAz: 'Mikroiqtisadiyyata giriş — 3-cü mühazirə',
    university: 'UNEC', faculty: 'Economics and Management', facultyAz: 'İqtisadiyyat və idarəetmə', major: 'Economics', majorAz: 'İqtisadiyyat', subject: 'Microeconomics', subjectAz: 'Mikroiqtisadiyyat',
    studyYear: 1, language: 'en', fileType: 'Notes', category: 'lecture-notes', uploadedAt: '2025-09-10', author: 'StudyHub Demo Team', authorAz: 'StudyHub nümunə komandası', downloads: 0, rating: 0,
    description: 'A demo note about consumer choice and market demand.',
    descriptionAz: 'İstehlakçı seçimi və bazar tələbi haqqında nümunə qeyd.',
    markdown: `# Consumer choice and demand\n\n> **Demo note:** This sample is provided to demonstrate the StudyHub reader. It is not an official course upload.\n\n## 1. Preferences\n\nConsumers compare bundles of goods according to their preferences. A **budget constraint** limits which bundles they can afford.\n\n### Key ideas\n\n- Utility represents satisfaction from a bundle.\n- The budget line shows affordable combinations.\n- A price change can alter the best affordable choice.\n\n| Term | Meaning |\n| --- | --- |\n| Utility | Satisfaction from consumption |\n| Income | Resources available to spend |\n| Demand | Quantity consumers are willing to buy |\n\n## 2. A simple demand function\n\nA simplified linear demand model is:\n\n\x60\x60\x60text\nQd = a - bP\n\x60\x60\x60\n\nHere, \x60P\x60 is price, while \x60a\x60 and \x60b\x60 are positive constants. When price rises, quantity demanded usually falls, all else equal.\n\nSee the [OpenStax economics textbook](https://openstax.org/details/books/principles-economics-3e) for more background.`,
  },
  {
    id: 'demo-proqramlasdirma-qeydi', isDemo: true, title: 'Python dəyişənləri və funksiyalar',
    university: 'ASOIU', faculty: 'Information Technology', facultyAz: 'İnformasiya texnologiyaları', major: 'Computer Science', majorAz: 'Kompüter elmləri', subject: 'Programming', subjectAz: 'Proqramlaşdırma',
    studyYear: 1, language: 'az', fileType: 'Notes', category: 'lecture-notes', uploadedAt: '2025-10-02', author: 'StudyHub Demo Team', authorAz: 'StudyHub nümunə komandası', downloads: 0, rating: 0,
    description: 'Sample notes covering variables, functions, and simple Python examples.',
    descriptionAz: 'Dəyişənlər, funksiyalar və sadə Python nümunələri haqqında nümunə qeydlər.',
    markdown: `# Python-da dəyişənlər və funksiyalar\n\n> **Nümunə qeyd:** Bu mətn StudyHub oxu səhifəsini nümayiş etdirmək üçündür. Rəsmi dərs materialı deyil.\n\n## Dəyişənlər\n\nDəyişən məlumatı yadda saxlamaq üçün istifadə olunan addır. Python-da dəyişən yaratmaq üçün ayrıca tip yazmaq lazım deyil.\n\n\x60\x60\x60python\nstudent = "Aylin"\nyear = 1\n\x60\x60\x60\n\n### Yadda saxla\n\n- Dəyişən adını mənalı seç.\n- Ad rəqəmlə başlaya bilməz.\n- Böyük və kiçik hərflər fərqlənir.\n\n## Funksiyalar\n\nFunksiya təkrar istifadə olunan kod hissəsidir:\n\n\x60\x60\x60python\ndef greet(name):\n    return f"Salam, {name}!"\n\nprint(greet("Aylin"))\n\x60\x60\x60\n\n| Anlayış | İzah |\n| --- | --- |\n| Parametr | Funksiyaya ötürülən giriş |\n| Return | Funksiyanın qaytardığı nəticə |\n\nƏlavə məlumat üçün [Python sənədlərinə](https://docs.python.org/3/tutorial/) bax.`
  },
];
