// Clearly labeled local demo quiz content. Replace this provider with Supabase later.
export const DEMO_QUIZZES = [
  {
    id: 'math-foundations', category: 'mathematics', difficulty: 'easy', minutes: 3,
    title: { en: 'Math Foundations', az: 'Riyaziyyatın əsasları' },
    description: { en: 'Warm up with arithmetic, algebra, and core mathematical ideas.', az: 'Hesablama, cəbr və əsas riyazi anlayışlarla məşq et.' },
    questions: [
      { prompt: { en: 'What is 15% of 200?', az: '200-ün 15%-i neçədir?' }, options: { en: ['15', '20', '30', '35'], az: ['15', '20', '30', '35'] }, answer: 2, explanation: { en: '10% of 200 is 20 and 5% is 10, so 15% is 30.', az: '200-ün 10%-i 20, 5%-i isə 10-dur. Buna görə 15% 30 edir.' } },
      { prompt: { en: 'Solve for x: 3x + 5 = 20.', az: 'x-i tap: 3x + 5 = 20.' }, options: { en: ['3', '5', '7', '8'], az: ['3', '5', '7', '8'] }, answer: 1, explanation: { en: 'Subtract 5 from both sides, then divide 15 by 3. x = 5.', az: 'Hər iki tərəfdən 5 çıx, sonra 15-i 3-ə böl. x = 5.' } },
      { prompt: { en: 'What is the area of a rectangle 4 units wide and 6 units long?', az: 'Eni 4, uzunluğu 6 vahid olan düzbucaqlının sahəsi nə qədərdir?' }, options: { en: ['10 square units', '20 square units', '24 square units', '28 square units'], az: ['10 kvadrat vahid', '20 kvadrat vahid', '24 kvadrat vahid', '28 kvadrat vahid'] }, answer: 2, explanation: { en: 'Rectangle area is width × length: 4 × 6 = 24.', az: 'Düzbucaqlının sahəsi en × uzunluqdur: 4 × 6 = 24.' } },
    ],
  },
  {
    id: 'computer-science-basics', category: 'computer-science', difficulty: 'medium', minutes: 4,
    title: { en: 'Computer Science Basics', az: 'Kompüter elmlərinin əsasları' },
    description: { en: 'Review algorithms, data, and the parts of a computer.', az: 'Alqoritmləri, verilənləri və kompüter hissələrini təkrarla.' },
    questions: [
      { prompt: { en: 'Which component performs most general-purpose calculations?', az: 'Ümumi hesablamaların çoxunu hansı komponent yerinə yetirir?' }, options: { en: ['CPU', 'SSD', 'Monitor', 'Keyboard'], az: ['Prosessor (CPU)', 'SSD', 'Monitor', 'Klaviatura'] }, answer: 0, explanation: { en: 'The CPU executes instructions and performs general-purpose calculations.', az: 'Prosessor (CPU) təlimatları icra edir və ümumi hesablamaları yerinə yetirir.' } },
      { prompt: { en: 'Which memory is typically volatile?', az: 'Hansı yaddaş növü adətən uçucudur?' }, options: { en: ['RAM', 'SSD', 'Optical disc', 'Flash drive'], az: ['RAM', 'SSD', 'Optik disk', 'Fleş yaddaş'] }, answer: 0, explanation: { en: 'RAM usually loses its contents when power is turned off.', az: 'RAM elektrik kəsildikdə adətən məlumatlarını itirir.' } },
      { prompt: { en: 'What does an algorithm describe?', az: 'Alqoritm nəyi təsvir edir?' }, options: { en: ['A sequence of steps to solve a problem', 'A physical computer part', 'A type of monitor', 'A storage connector'], az: ['Məsələni həll etmək üçün addımlar ardıcıllığını', 'Kompüterin fiziki hissəsini', 'Monitor növünü', 'Yaddaş birləşdiricisini'] }, answer: 0, explanation: { en: 'An algorithm is a finite, ordered set of steps for completing a task or solving a problem.', az: 'Alqoritm tapşırığı yerinə yetirmək və ya məsələni həll etmək üçün sonlu, ardıcıl addımlar toplusudur.' } },
    ],
  },
  {
    id: 'programming-starters', category: 'programming', difficulty: 'easy', minutes: 3,
    title: { en: 'Programming Starters', az: 'Proqramlaşdırmaya giriş' },
    description: { en: 'Check your understanding of variables, functions, and lists.', az: 'Dəyişənlər, funksiyalar və siyahılar üzrə biliklərini yoxla.' },
    questions: [
      { prompt: { en: 'In Python, which symbol starts a comment?', az: 'Python-da şərh hansı simvolla başlayır?' }, options: { en: ['//', '#', '<!--', '/*'], az: ['//', '#', '<!--', '/*'] }, answer: 1, explanation: { en: 'Python uses # for a single-line comment.', az: 'Python-da birsətirli şərh üçün # işarəsi istifadə olunur.' } },
      { prompt: { en: 'Which keyword defines a function in Python?', az: 'Python-da funksiya hansı açar sözlə təyin olunur?' }, options: { en: ['func', 'function', 'def', 'make'], az: ['func', 'function', 'def', 'make'] }, answer: 2, explanation: { en: 'A Python function definition begins with the def keyword.', az: 'Python funksiyasının təyini def açar sözü ilə başlayır.' } },
      { prompt: { en: 'What is the index of the first item in a Python list?', az: 'Python siyahısında ilk elementin indeksi neçədir?' }, options: { en: ['0', '1', '-1', 'Depends on the list'], az: ['0', '1', '-1', 'Siyahıdan asılıdır'] }, answer: 0, explanation: { en: 'Python lists use zero-based indexing, so the first item is at index 0.', az: 'Python siyahılarında indeksləmə sıfırdan başlayır, buna görə ilk elementin indeksi 0-dır.' } },
    ],
  },
  {
    id: 'economics-intro', category: 'economics', difficulty: 'medium', minutes: 4,
    title: { en: 'Introduction to Economics', az: 'İqtisadiyyata giriş' },
    description: { en: 'Explore scarcity, opportunity cost, and basic market ideas.', az: 'Qıtlıq, alternativ xərc və bazarın əsas anlayışlarını öyrən.' },
    questions: [
      { prompt: { en: 'What is opportunity cost?', az: 'Alternativ xərc nədir?' }, options: { en: ['The value of the next best alternative given up', 'The total money in a bank', 'A tax on imported goods', 'The cost of producing every option'], az: ['Seçim zamanı imtina edilən ən yaxşı alternativin dəyəri', 'Bankdakı ümumi pul məbləği', 'İdxal olunan mallara vergi', 'Bütün seçimlərin istehsal xərci'] }, answer: 0, explanation: { en: 'Opportunity cost is the value of the best alternative you give up when making a choice.', az: 'Alternativ xərc qərar verərkən imtina etdiyin ən yaxşı seçimin dəyəridir.' } },
      { prompt: { en: 'If demand rises while supply stays the same, what usually happens to the market price?', az: 'Təklif dəyişmədikdə tələb artsa, bazar qiyməti adətən necə dəyişir?' }, options: { en: ['It rises', 'It falls', 'It becomes zero', 'It never changes'], az: ['Artır', 'Azalır', 'Sıfır olur', 'Heç vaxt dəyişmir'] }, answer: 0, explanation: { en: 'With supply unchanged, stronger demand usually puts upward pressure on price.', az: 'Təklif dəyişmədikdə tələbin artması adətən qiymətə yüksəlmə təzyiqi yaradır.' } },
      { prompt: { en: 'Inflation is a sustained increase in what?', az: 'İnflyasiya nə qiymətlərin davamlı artımıdır?' }, options: { en: ['The general price level', 'The number of firms', 'Worker productivity', 'The value of one product only'], az: ['Ümumi qiymət səviyyəsinin', 'Şirkətlərin sayının', 'Əmək məhsuldarlığının', 'Yalnız bir məhsulun dəyərinin'] }, answer: 0, explanation: { en: 'Inflation means a sustained rise in the overall price level of goods and services.', az: 'İnflyasiya mal və xidmətlərin ümumi qiymət səviyyəsinin davamlı artmasıdır.' } },
    ],
  },
  {
    id: 'statistics-essentials', category: 'statistics', difficulty: 'easy', minutes: 3,
    title: { en: 'Statistics Essentials', az: 'Statistikanın əsasları' },
    description: { en: 'Practice averages, medians, and interpreting data.', az: 'Orta qiymət, median və verilənlərin şərhi üzrə məşq et.' },
    questions: [
      { prompt: { en: 'What is the mean of 2, 4, and 6?', az: '2, 4 və 6 ədədlərinin ədədi ortası neçədir?' }, options: { en: ['3', '4', '5', '6'], az: ['3', '4', '5', '6'] }, answer: 1, explanation: { en: 'Add the values and divide by the count: (2 + 4 + 6) ÷ 3 = 4.', az: 'Ədədləri topla və sayına böl: (2 + 4 + 6) ÷ 3 = 4.' } },
      { prompt: { en: 'What is the median of 1, 3, 8?', az: '1, 3, 8 ədədlərinin medianı hansıdır?' }, options: { en: ['1', '3', '4', '8'], az: ['1', '3', '4', '8'] }, answer: 1, explanation: { en: 'The median is the middle value in an ordered list. Here it is 3.', az: 'Median sıralanmış siyahının ortasında dayanan qiymətdir. Burada cavab 3-dür.' } },
      { prompt: { en: 'What does a larger standard deviation generally indicate?', az: 'Daha böyük standart kənarlaşma adətən nəyi göstərir?' }, options: { en: ['Data points are more spread out', 'The mean is always larger', 'There are fewer observations', 'All values are identical'], az: ['Verilənlər daha geniş yayılıb', 'Ədədi orta həmişə böyükdür', 'Müşahidələrin sayı azdır', 'Bütün qiymətlər eynidir'] }, answer: 0, explanation: { en: 'A larger standard deviation means observations tend to lie farther from the mean.', az: 'Standart kənarlaşmanın böyük olması müşahidələrin orta qiymətdən daha uzaq yerləşdiyini göstərir.' } },
    ],
  },
  {
    id: 'business-management', category: 'business', difficulty: 'hard', minutes: 5,
    title: { en: 'Business Management', az: 'Biznesin idarə edilməsi' },
    description: { en: 'Review strategy, planning, and organizational decision-making.', az: 'Strategiya, planlaşdırma və təşkilati qərarverməni təkrarla.' },
    questions: [
      { prompt: { en: 'In a SWOT analysis, which item is an internal factor?', az: 'SWOT təhlilində hansı amil daxili amildir?' }, options: { en: ['A company strength', 'A new market regulation', 'A competitor entering the market', 'A change in customer tastes'], az: ['Şirkətin güclü tərəfi', 'Yeni bazar qaydası', 'Bazara yeni rəqibin daxil olması', 'Müştəri zövqlərinin dəyişməsi'] }, answer: 0, explanation: { en: 'Strengths and weaknesses are internal; opportunities and threats are external.', az: 'Güclü və zəif tərəflər daxili, imkanlar və təhdidlər isə xarici amillərdir.' } },
      { prompt: { en: 'What is a key purpose of a measurable objective?', az: 'Ölçülə bilən məqsədin əsas üstünlüyü nədir?' }, options: { en: ['Progress can be evaluated', 'It removes all business risk', 'It guarantees profit', 'It replaces planning'], az: ['İrəliləyişi qiymətləndirmək mümkündür', 'Bütün biznes risklərini aradan qaldırır', 'Mənfəətə zəmanət verir', 'Planlaşdırmanı əvəz edir'] }, answer: 0, explanation: { en: 'A measurable objective provides evidence that helps a team track progress.', az: 'Ölçülə bilən məqsəd komandaya irəliləyişi izləmək üçün əsas verir.' } },
      { prompt: { en: 'Which statement best describes delegation?', az: 'Tapşırığın həvalə edilməsini hansı fikir daha yaxşı təsvir edir?' }, options: { en: ['Assigning responsibility and authority for a task', 'Removing all accountability', 'Avoiding team communication', 'Changing an organization’s mission'], az: ['Tapşırıq üçün məsuliyyət və səlahiyyət vermək', 'Bütün cavabdehliyi aradan qaldırmaq', 'Komanda ünsiyyətindən qaçmaq', 'Təşkilatın missiyasını dəyişmək'] }, answer: 0, explanation: { en: 'Delegation assigns work and appropriate authority while the manager retains accountability.', az: 'Həvaləetmə işi və müvafiq səlahiyyəti ötürür, rəhbərin ümumi cavabdehliyi isə qalır.' } },
    ],
  },
  {
    id: 'english-language', category: 'english', difficulty: 'medium', minutes: 4,
    title: { en: 'English Language Check', az: 'İngilis dili üzrə yoxlama' },
    description: { en: 'Test grammar, vocabulary, and common sentence patterns.', az: 'Qrammatika, söz ehtiyatı və cümlə quruluşu üzrə biliklərini yoxla.' },
    questions: [
      { prompt: { en: 'Choose the correct sentence.', az: 'Düzgün cümləni seç.' }, options: { en: ['She go to class every day.', 'She goes to class every day.', 'She going to class every day.', 'She gone to class every day.'], az: ['She go to class every day.', 'She goes to class every day.', 'She going to class every day.', 'She gone to class every day.'] }, answer: 1, explanation: { en: 'In the present simple, a third-person singular verb usually takes -s: she goes.', az: 'İndiki sadə zamanda üçüncü şəxsin təkində felə adətən -s artırılır: she goes.' } },
      { prompt: { en: 'What is the past tense of “write”?', az: '“Write” felinin keçmiş zamanı hansıdır?' }, options: { en: ['Writed', 'Written', 'Wrote', 'Writing'], az: ['Writed', 'Written', 'Wrote', 'Writing'] }, answer: 2, explanation: { en: '“Write” is irregular; its simple past form is “wrote”.', az: '“Write” qaydasız feldir; onun sadə keçmiş zaman forması “wrote” olur.' } },
      { prompt: { en: 'Which word is closest in meaning to “accurate”?', az: '“Accurate” sözünə mənaca ən yaxın söz hansıdır?' }, options: { en: ['Correct', 'Late', 'Unclear', 'Ordinary'], az: ['Correct', 'Late', 'Unclear', 'Ordinary'] }, answer: 0, explanation: { en: '“Accurate” means correct or exact.', az: '“Accurate” sözü düzgün və ya dəqiq deməkdir.' } },
    ],
  },
];
