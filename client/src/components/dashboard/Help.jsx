import { useState } from "react";

const topics = [
  [
    "overview",
    "ابدأ من هنا والمعاينة",
    "Getting started and using the phone",
    "افتح Overview عشان تشوف عدد الأعمال. دوس على كارت Projects أو Films عشان تفتح محرّره. من قايمة الموبايل فوق تقدر تتنقل بين أقسام الداشبورد.",
    "Open Overview for collection counts. Select Projects or Films to open its editor. On a narrow screen, use the section menu above the workspace.",
    "غيّر حاجة بسيطة وشوفها فورًا في التليفون. في وضع الاختيار، دوس على العنصر جوّه التليفون عشان تروح للحقل بتاعه. اقفل وضع الاختيار لو عايز تجرّب اللينكات والأزرار.",
    "Edit a field and check the phone immediately. In selection mode, click a preview element to focus its editor. Turn selection off to try links and buttons.",
  ],
  [
    "history",
    "الحفظ والنشر والرجوع لنسخة",
    "Saving, publishing and restoring",
    "Save Draft بيحفظ شغلك عشان ترجعله بعدين. Publish بيحفظ التعديلات المفتوحة وينشرها للناس. بص على رقم Draft ورقم Live فوق عشان تعرف إنت شغال على إيه.",
    "Save Draft keeps work for your next session. Publish saves pending edits and makes the draft public. The status strip shows the draft and live version numbers.",
    "افتح Version history واختار Drafts أو Published. كل قايمة فيها آخر خمس نسخ كاملة. السادسة بتشيل الأقدم. اختار Restore… وراجع الرقم، وبعدها Restore as draft. الاسترجاع بيستبدل أي تعديلات لسه مفتوحة، والموقع بيتغيّر لما تنشر. لو ظهر تعارض مع جلسة تانية، انسخ تعديلاتك المهمة قبل ما تعمل Reload.",
    "Open Version history and choose Drafts or Published. Each list keeps five full versions. Saving a sixth removes the oldest in that list. Choose Restore… and confirm Restore as draft. This replaces unsaved edits. Publish when ready to update the live site. If another session changed the draft, copy any unsaved text before reloading.",
  ],
  [
    "profile",
    "الاسم والمقدمة وسكشن About",
    "Profile, introduction and About",
    "من Profile غيّر الاسم والوظيفة والجملة اللي في أول الصفحة، وتحتهم هتلاقي كارت CV / Resume. افتح About عشان تعدّل عنوان النبذة ووصفها.",
    "Use Profile for the opening name, role and introduction; the CV / Resume card sits right below them. Open About to edit the biography heading and paragraph.",
    "صورة الغلاف والبورتريه هتلاقيهم في Homepage layout تحت Homepage imagery. الخدمات بتاعة What I Do موجودة في Categories & services. راجع النتيجة في المعاينة قبل الحفظ.",
    "Choose the hero photograph and portrait under Homepage layout → Homepage imagery. Edit What I Do under Categories & services, then review the result on the phone.",
  ],
  [
    "projects",
    "المشاريع والفلاتر",
    "Projects and category filters",
    "من Homepage layout افتح Categories & services واعمل التصنيفات اللي محتاجها. بعد كده افتح Projects، ضيف مشروع واكتب عنوانه واختار تصنيفه وحط السنة والوصف.",
    "Create filter names under Homepage layout → Categories & services. Open Projects, add a project, enter its title, select its category and fill in the year and description.",
    "اختار غلاف للكارت وصور للـ Gallery. كمان اكتب Short summary وClient وYour role وTools، ولو فيه صفحة خارجية حط لينك المشروع كامل. كل ده بيظهر في صفحة المشروع المستقلة. في المعاينة الكارت مبيفتحش الصفحة، افتح الموقع المنشور عشان تجرّبها.",
    "Pick a cover and gallery images. Also fill in Short summary, Client, Your role and Tools, plus a full external project URL if available. All of it appears on the project’s own page. In the phone preview cards do not open the page; open the published site to try it.",
  ],
  [
    "films",
    "الأفلام والبوسترات",
    "Film cards and playback",
    "افتح Films وضيف فيلم. اكتب الاسم ودورك والسنة والوصف. اختار فيديو للتشغيل من المكتبة، وفي Film Poster & Stills اختار البوستر ولقطات إضافية لو حابب. اكتب كمان Duration وTools وShort summary ولينك مشاهدة خارجي لو عندك.",
    "In Films, add a film and enter its title, your role, year and description. Choose the video from the library, then the poster and optional stills under Film Poster & Stills. Also add Duration, Tools, a short summary and an external watch link if you have one.",
    "الكارت بيفتح صفحة الفيلم المستقلة فيها المشغّل الكبير والتفاصيل. لو حاطط بوستر بس، الصفحة بتعرض الصورة. عنوان السكشن ونص الزرار بيتغيّروا من Homepage layout تحت Films.",
    "A card opens the film’s own page with a large player and its details. A poster-only film shows the image instead. Edit the section heading and button text under Homepage layout → Films.",
  ],
  [
    "detail",
    "صفحات المشاريع والأفلام",
    "Project and film pages",
    "لما الزائر يدوس على كارت مشروع أو فيلم بتفتح صفحة مستقلة برابط خاص بيها تقدر تبعته لأي حد. فيها العنوان، الملخص، بيانات (السنة، التصنيف، العميل، الدور، الأدوات، المدة)، الوصف، معرض الصور، وزرار Next وPrevious. أي بيان تسيبه فاضي مبيظهرش.",
    "Clicking a project or film card opens its own page with a shareable link. It shows the title, summary, details (year, category, client, role, tools, duration), description, gallery and Next / Previous buttons. Any detail left empty is simply not shown.",
    "نصوص الصفحات دي (Back، Gallery، Client، Next project وغيرها) بتتغيّر من Homepage layout تحت Project & film pages. بعد ما تنشر افتح كارت من الموقع الحقيقي وراجع الصفحة. زرار Back بيرجّع الزائر لنفس مكانه.",
    "Edit the labels on these pages (Back, Gallery, Client, Next project…) under Homepage layout → Project & film pages. After publishing, open a card on the live site to check the page. The Back button returns visitors to where they were.",
    "editorial",
  ],
  [
    "cv",
    "زرار تحميل الـ CV",
    "The Download CV button",
    "افتح Profile ونزّل لتحت لحد كارت CV / Resume. دوس Upload CV (PDF) واختار الملف، وبعد الرفع بيتحدد لوحده. أو الصق لينك (Drive مثلاً) في الخانة اللي تحتها، وده بيتستخدم لو مفيش ملف مرفوع.",
    "Open Profile and scroll to the CV / Resume card. Choose Upload CV (PDF) and pick the file; it is selected automatically once uploaded. Or paste a link (for example Google Drive) in the field below; it is used only when no file is uploaded.",
    "زرار Download CV بيظهر في الهيرو جنب زرار Explore. الملف المرفوع بينزل مباشرة، واللينك بيفتح في تاب جديد. Test download بيجرّب المسودة قبل النشر. كل الملفات القديمة في Previously uploaded والاسم والزرار نفسه من Homepage layout تحت Hero & about. احفظ وانشر عشان يظهر للزوار.",
    "The Download CV button appears in the hero beside Explore. An uploaded file downloads directly, while a link opens in a new tab. Test download checks the draft before publishing. Older files are under Previously uploaded, and the button label is under Homepage layout → Hero & about. Save and publish to show it to visitors.",
    "profile",
  ],
  [
    "typing",
    "أنيميشن الكتابة والناف بار",
    "Typing animation and the navbar",
    "الاسم والمسميات والجملة اللي في أول صفحة بتتكتب حرف حرف كأن حد بيكتبها. من Homepage layout تحت Hero & about تقدر تقفلها (Typing animation = off) أو تغيّر السرعة (slow / normal / fast). الزائر لو عمل scroll أو داس أي مفتاح بتكمل فورًا.",
    "The name, roles and introduction in the opening section type themselves letter by letter. Under Homepage layout → Hero & about you can turn it off (Typing animation = off) or change the speed (slow / normal / fast). If a visitor scrolls or presses a key it finishes instantly.",
    "الأنيميشن بتشتغل مرة واحدة لما الموقع يفتح، ومبتشتغلش في معاينة التليفون ولا لمن عنده Reduce motion. أيقونات السوشيال في الناف بار فضلت في صف واحد، ولما عددها يزيد بتصغر بدل ما تنزل تحت أو تقرّب من أسماء السكاشن.",
    "It plays once per page load, and not in the phone preview or for visitors who prefer reduced motion. The navbar social icons stay on one row and shrink as you add more, instead of wrapping or crowding the section names.",
    "editorial",
  ],
  [
    "process",
    "خطوات الشغل والمهارات والخبرات",
    "Process, skills and experience",
    "من Process ضيف كل خطوة بعنوان ووصف. الزائر بيشوف الخطوات لما يدوس زرار العملية. الصور التلاتة اللي في الشريط بتختارهم من Homepage imagery.",
    "Add a title and description for each Process step. Visitors open the steps with the process button. Set the three strip images under Homepage imagery.",
    "ضيف المهارات من Skills والخبرات من Experience. عناوين الجزء ده والزرار موجودين في Homepage layout تحت Process & skills. استخدم Section Visibility عشان تختار الأجزاء الظاهرة.",
    "Add skills in Skills and work entries in Experience. Edit the headings and button under Homepage layout → Process & skills. Choose which parts appear in Section Visibility.",
  ],
  [
    "editorial",
    "التعليم والإنجازات",
    "Education and achievements",
    "افتح Homepage layout وبعدها Education. عدّل عنوان البانر والوصف والزرار وصورة الغلاف. من نفس المجموعة تقدر تغيّر صورة القاعة، مجالات التركيز وأيقوناتها، صور الأعمال والاقتباس.",
    "In Homepage layout → Education, edit the banner title, introduction, action and hero image. The same group holds the lecture hall, focus areas and icons, works photos and quotation.",
    "افتح Achievements عشان تغيّر البانر أو تضيف جايزة بعنوان وتصنيف ووصف وصورة. جرّب عنوانك في معاينة التليفون. عشان تظهر السكشن في الناف بار اتأكد إنه ظاهر من Section Visibility.",
    "Open Achievements to edit its cover or add an award with a title, label, description and image. Check your title on the phone. Enable the section in Section Visibility to include it in navigation.",
  ],
  [
    "visibility",
    "إظهار السكاشن وترتيب الصفحة",
    "Section visibility and page order",
    "افتح Section Visibility. علّم قدّام السكشن عشان يظهر، أو شيل العلامة عشان تخفيه وتحتفظ بالمحتوى. استخدم الأسهم عشان تطلّعه أو تنزّله.",
    "Open Section Visibility. Check a section to show it, or uncheck it to hide it while keeping the content. Use the arrows to move it up or down.",
    "راجع ترتيب الصفحة ولينكات الناف في المعاينة. الهيدر ليه اختيار إظهار وبيفضل فوق. اعمل Save Draft لو لسه بتجرّب، أو Publish عشان الزوار يشوفوا الترتيب الجديد.",
    "Check the page and navigation order in preview. The header has a visibility switch and stays at the top. Save a draft while experimenting, or publish the new order.",
  ],
  [
    "appearance",
    "الألوان ولوجو التاب وعناوين المحرر",
    "Palette, browser logo and editor labels",
    "من Appearance اختار ألوان البورتفوليو وراجع وضوح الكلام فوق الخلفيات. علامة M في الناف بتتغير من Homepage layout تحت Navigation. لوجو تاب المتصفح ليه اختيار منفصل.",
    "In Appearance, choose the portfolio colors and check text contrast. The navbar mark is under Homepage layout → Navigation. The browser tab has its own image setting.",
    "افتح Homepage layout ← Homepage imagery ← Browser tab logo. اختار صورة مربعة بسيطة من المكتبة. هتشوفها على تاب الداشبورد فورًا. انشرها عشان تظهر للزائر. Remove بيرجّع علامة M. ولو عايز تغيّر أسماء الحقول جوّه الداشبورد، افتح Customize editor labels واحفظ بـ Save labels.",
    "Open Homepage layout → Homepage imagery → Browser tab logo. Select a simple square image. The dashboard tab previews it immediately. Publish to update visitors’ tabs. Remove restores the M monogram. To rename dashboard fields, use Customize editor labels and Save labels.",
  ],
  [
    "contact",
    "الفوتر والتواصل والسوشيال",
    "Footer, contact details and social icons",
    "من Contact اكتب الإيميل ورقم الموبايل، ويفضل بمفتاح الدولة زي +20. الاتنين بيظهروا في الفوتر كروابط للاتصال والبريد. عدّل عنوان التواصل والمكان من نفس الشاشة.",
    "In Contact, enter the email address and phone number, preferably with the country code. The footer links open email and phone apps. Edit the contact heading and location here too.",
    "ضيف منصة وحط اللينك الكامل وفعّل ظهورها. تقدر تخفيها وترجعها بعدين أو تختار أيقونة مخصصة. راجع الهيدر والفوتر بعد النشر.",
    "Add a platform, enter its full URL and enable its visibility. Hide a link for later or choose a custom icon. Check both the header and footer after publishing.",
  ],
  [
    "media",
    "رفع الصور والفيديوهات واستكمال الرفع",
    "Media uploads and recovery",
    "افتح Media Library واختار الملفات. الحد على الباقة المجانية: 10 ميجا و25 ميجابكسل للصورة، و100 ميجا للفيديو بصيغة MP4 (H.264) أو WebM. ملف الـ CV (PDF) بيترفع من Profile ومش بيظهر هنا. بعد اكتماله اختار الملف من Choose Media في مكانه.",
    "Choose files in Media Library. On the free plan: up to 10 MB and 25 megapixels per image, and 100 MB per video in MP4 (H.264) or WebM. The CV (PDF) is uploaded from Profile and does not appear here. Once uploaded, pick the asset with Choose Media in its editor.",
    "تقدر تتنقل جوّه الداشبورد والرفع شغّال. سيب التاب مفتوح. لو النت قطع، الطابور بيحاول يكمل لما يرجع. لو ظهر Retry دوس عليه. الريفريش أو قفل التاب بيمسح الطابور. لو الحذف اترفض، راجع استخدام الملف في المسودة والمنشور والنسخ المحفوظة.",
    "Keep the tab open while working elsewhere in the dashboard. The queue retries interrupted uploads when connectivity returns. Use Retry if prompted. Reloading or closing the tab clears the queue. If deletion is blocked, check the draft, publication and retained versions for references.",
  ],
  [
    "password",
    "الباسورد وتسجيل الخروج",
    "Password and sign-out",
    "افتح Change password، اكتب الباسورد الحالي وبعده الجديد مرتين. اختار باسورد 12 حرف على الأقل. دوس Change password واستنى رسالة النجاح.",
    "Open Change password, enter your current password and enter the new one twice. Use at least 12 characters. Submit and wait for confirmation.",
    "تغيير الباسورد بيتنفذ فورًا وبيخرج الجلسات التانية. قبل Logout احفظ تعديلاتك واستنى الرفع يخلص عشان تلاقي شغلك لما ترجع.",
    "A password change takes effect immediately and signs out other sessions. Save pending edits and finish uploads before logging out.",
  ],
];

export default function Help({ onNavigate }) {
  const [ar, setAr] = useState(() => {
    try {
      return localStorage.getItem("studio-help-language") !== "en";
    } catch {
      return true;
    }
  });
  const [query, setQuery] = useState("");
  function language(next) {
    setAr(next);
    setQuery("");
    try {
      localStorage.setItem("studio-help-language", next ? "ar" : "en");
    } catch {}
  }
  const rows = topics.filter((topic) =>
    topic.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section
      lang={ar ? "ar-EG" : "en"}
      dir={ar ? "rtl" : "ltr"}
      className="max-w-4xl rounded-2xl bg-white p-5 md:p-8 border border-black/10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold">
          {ar ? "دليل استخدام الداشبورد" : "Dashboard guide"}
        </h2>
        <div className="flex gap-1 rounded-xl bg-stone-100 p-1">
          {[
            [true, "عربي"],
            [false, "English"],
          ].map(([value, label]) => (
            <button
              key={label}
              aria-pressed={ar === value}
              onClick={() => language(value)}
              className={
                "rounded-lg px-4 py-2 text-sm " +
                (ar === value ? "bg-[#24251D] text-white" : "")
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <label className="my-6 grid gap-2 text-sm">
        {ar ? "بتدوّر على إيه؟" : "Search the guide"}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="rounded-xl border border-black/20 px-4 py-3"
        />
      </label>
      {rows.map(([id, at, et, a1, e1, a2, e2, target]) => (
        <details key={id} className="border-t border-stone-200 py-3">
          <summary className="cursor-pointer py-1 font-medium">
            {ar ? at : et}
          </summary>
          <div className="mt-3 grid gap-3 text-sm leading-7 text-stone-700">
            <p>{ar ? a1 : e1}</p>
            <p>{ar ? a2 : e2}</p>
            <button
              onClick={() => onNavigate(target || id)}
              className="w-fit underline underline-offset-4"
            >
              {ar ? "افتح القسم" : "Open section"}
            </button>
          </div>
        </details>
      ))}
      {!rows.length && (
        <p role="status">
          {ar
            ? "مفيش نتيجة. جرّب اسم القسم أو كلمة تانية."
            : "No matches. Try a section name or another word."}
        </p>
      )}
    </section>
  );
}
