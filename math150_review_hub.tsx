import React, { useState, useEffect, useMemo } from 'react';
import { BookOpen, Globe, LayoutList, AlignLeft, CheckCircle2, XCircle, Lightbulb, Moon, Sun, Image as ImageIcon, Sparkles, MessageSquare, Send, Loader2, PlayCircle, RefreshCw, GraduationCap } from 'lucide-react';

// --- Gemini API Setup ---
const apiKey = ""; // API Key is empty by default
const isApiEnabled = apiKey.trim() !== "";

// Exponential backoff fetch
const fetchWithRetry = async (url, options, retries = 5) => {
  const delays = [1000, 2000, 4000, 8000, 16000];
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, options);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      return await res.json();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(resolve => setTimeout(resolve, delays[i]));
    }
  }
};

const callGeminiAPI = async (prompt, isJson = false) => {
  if (!isApiEnabled) return null;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: { parts: [{ text: "You are an expert university professor teaching Discrete Mathematics (MATH 150). Be helpful, clear, and mathematically accurate." }] }
  };

  if (isJson) payload.generationConfig = { responseMimeType: "application/json" };

  try {
    const data = await fetchWithRetry(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};

// --- Helper Functions ---
// Shuffle array safely
const shuffleArray = (array) => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

// --- Course Data & Static Question Bank ---
const initialCourseData = [
  {
    id: 1,
    title: { ar: 'الفصل الأول: المنطق والبراهين (Logic and Proofs)', en: 'Chapter 1: Logic and Proofs' },
    group: 'A',
    content: {
      full: {
        ar: `المنطق الافتراضي (Propositional Logic):
• العبارة (Proposition): جملة خبرية إما أن تكون صائبة (T) أو خاطئة (F).
• الروابط الأساسية: النفي (¬)، العطف (∧)، الفصل (∨)، الفصل الحصري (⊕)، الاشتراط (→)، والتكافؤ (↔).
• التكافؤ المنطقي (Logical Equivalences):
  - قوانين دي مورغان: ¬(p ∧ q) ≡ ¬p ∨ ¬q ، و ¬(p ∨ q) ≡ ¬p ∧ ¬q.
  - قانون الامتصاص (Absorption): p ∨ (p ∧ q) ≡ p.
  - المعاكس الإيجابي (Contrapositive): العبارة p → q تكافئ تماماً ¬q → ¬p.
  - العكس (Converse): q → p (لا يكافئ العبارة الأصلية).

المحمولات والمكممات (Predicates and Quantifiers):
• المكمم الكلي (∀): صحيحة لجميع قيم المجال.
• المكمم الوجودي (∃): يوجد على الأقل عنصر واحد.
• نفي المكممات: ¬(∀x P(x)) ≡ ∃x ¬P(x).

البراهين (Proofs):
• البرهان المباشر (Direct): لإثبات p → q، نفرض أن p صحيحة ونثبت q.
• البرهان بالمعاكس الإيجابي (Contraposition): نفرض ¬q ونثبت ¬p.
• البرهان بالتناقض (Contradiction): نفرض نفي النتيجة ونصل إلى تناقض رياضي.`,
        en: `Propositional Logic:
• Proposition: A declarative statement that is either T or F.
• Connectives: Negation (¬), AND (∧), OR (∨), XOR (⊕), Implication (→), Biconditional (↔).
• Equivalences:
  - De Morgan's Laws: ¬(p ∧ q) ≡ ¬p ∨ ¬q.
  - Contrapositive: p → q ≡ ¬q → ¬p.
  - Converse: q → p (NOT equivalent to original).

Predicates and Quantifiers:
• Universal (∀): For all. Existential (∃): There exists.
• Negation: ¬(∀x P(x)) ≡ ∃x ¬P(x).

Proofs:
• Direct Proof: assume p, prove q.
• Contraposition: assume ¬q, prove ¬p.
• Contradiction: assume negation of the conclusion and find a logical impossibility.`
      },
      summary: {
        ar: 'المنطق: العبارات (T/F). التكافؤات: دي مورغان، المعاكس الإيجابي (p→q ≡ ¬q→¬p). المكممات: ∀ (للكل)، ∃ (يوجد). نفي المكمم يعكسه.',
        en: 'Logic: Propositions (T/F). Equivalences: De Morgan, Contrapositive (p→q ≡ ¬q→¬p). Quantifiers: ∀, ∃. Negation flips them.'
      }
    },
    visuals: [],
    questions: [
      {
        type: 'mcq',
        text: { ar: 'العبارة ¬(p ∨ q) تكافئ منطقياً:', en: 'The expression ¬(p ∨ q) is logically equivalent to:' },
        options: [{ id: 1, text: '¬p ∧ ¬q' }, { id: 2, text: '¬p ∨ ¬q' }, { id: 3, text: 'p ∧ q' }, { id: 4, text: 'p ∨ q' }],
        correctId: 1,
        explanation: { ar: 'قانون دي مورغان ينفي الطرفين ويقلب الـ OR إلى AND.', en: 'De Morgan\'s Law: Negating OR flips it to AND and negates operands.' }
      },
      {
        type: 'mcq',
        text: { ar: 'المعاكس الإيجابي (Contrapositive) للعبارة p → q هو:', en: 'The Contrapositive of p → q is:' },
        options: [{ id: 1, text: 'q → p' }, { id: 2, text: '¬p → ¬q' }, { id: 3, text: '¬q → ¬p' }, { id: 4, text: '¬p ∨ q' }],
        correctId: 3,
        explanation: { ar: 'المعاكس الإيجابي يعكس الترتيب وينفي الطرفين معاً.', en: 'Contrapositive flips order and negates both sides.' }
      },
      {
        type: 'tf',
        text: { ar: 'نفي العبارة ∃x P(x) هو ∀x ¬P(x).', en: 'The negation of ∃x P(x) is ∀x ¬P(x).' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 1,
        explanation: { ar: 'نفي المكمم الوجودي يعطي مكمماً كلياً مع نفي العبارة الداخلية.', en: 'Negating an existential quantifier gives a universal quantifier with negated predicate.' }
      },
      {
        type: 'mcq',
        text: { ar: 'في جدول الصواب لـ 4 متغيرات، كم عدد الصفوف؟', en: 'In a truth table with 4 variables, how many rows are there?' },
        options: [{ id: 1, text: '4' }, { id: 2, text: '8' }, { id: 3, text: '16' }, { id: 4, text: '32' }],
        correctId: 3,
        explanation: { ar: 'عدد الصفوف = 2^n. 2^4 = 16.', en: 'Number of rows = 2^n. 2^4 = 16.' }
      },
      {
        type: 'mcq',
        text: { ar: 'العبارة المعاكسة (Converse) لـ p → q هي:', en: 'The Converse of p → q is:' },
        options: [{ id: 1, text: '¬q → ¬p' }, { id: 2, text: '¬p → ¬q' }, { id: 3, text: 'q → p' }, { id: 4, text: 'p ∧ ¬q' }],
        correctId: 3,
        explanation: { ar: 'العكس (Converse) يكتفي بتبديل الفرضية والنتيجة بدون نفي.', en: 'Converse simply swaps the hypothesis and conclusion.' }
      },
      {
        type: 'tf',
        text: { ar: 'العبارة التوتولوجية (Tautology) هي التي تكون دائماً خاطئة.', en: 'A Tautology is a proposition that is always false.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 2,
        explanation: { ar: 'التوتولوجي هي عبارة صائبة دائماً. العبارة الخاطئة دائماً تسمى Contradiction.', en: 'A tautology is always true. Always false is a Contradiction.' }
      }
    ]
  },
  {
    id: 12,
    title: { ar: 'الفصل الثاني عشر: الجبر البولي (Boolean Algebra)', en: 'Chapter 12: Boolean Algebra' },
    group: 'A',
    content: {
      full: {
        ar: `الجبر البولي (Boolean Algebra):
• يتعامل مع القيمتين 0 و 1. العمليات: (+) OR، (·) AND، (') NOT.
• قوانين التبسيط (Identities):
  - قانون الامتصاص (Absorption): x + xy = x ، و x(x + y) = x.
  - قانون دي مورغان: (x + y)' = x'y' ، و (xy)' = x' + y'.
  - قاعدة إضافية: x + x'y = x + y.

الدوال البولية (Boolean Functions):
• عدد الدوال البولية الممكنة لعدد n من المتغيرات هو بالضبط: 2^(2^n). (احذر الخطأ الشائع 2^n).
• المصطلحات الصغرى (Minterms): تعبير مضروب يحتوي جميع المتغيرات. عددها = 2^n.
• Sum of Products (SOP): مجموع المصطلحات الصغرى التي نتيجتها 1.

البوابات (Logic Gates):
• NAND و NOR تسمى "بوابات شاملة" (Functionally Complete)، يمكن بناء أي دالة باستخدام إحداها فقط.`,
        en: `Boolean Algebra:
• Uses values 0 and 1. Operations: (+) OR, (·) AND, (') NOT.
• Identities:
  - Absorption: x + xy = x, and x(x + y) = x.
  - De Morgan: (x + y)' = x'y'.
  - Useful rule: x + x'y = x + y.

Boolean Functions:
• Number of possible Boolean functions for n variables = 2^(2^n).
• Number of Minterms = 2^n.
• Sum of Products (SOP): ORing minterms that evaluate to 1.

Logic Gates:
• NAND and NOR are Functionally Complete (can represent any Boolean function).`
      },
      summary: {
        ar: 'قانون الامتصاص: x + xy = x. عدد الدوال البولية: 2^(2^n). المصطلحات Minterms عددها 2^n. بوابات NAND/NOR شاملة.',
        en: 'Absorption: x + xy = x. Boolean functions count: 2^(2^n). Minterms count: 2^n. NAND/NOR are functionally complete.'
      }
    },
    visuals: [],
    questions: [
      {
        type: 'mcq',
        text: { ar: 'كم عدد الدوال البولية (Boolean functions) الممكنة لـ 3 متغيرات؟', en: 'How many Boolean functions of degree 3 are there?' },
        options: [{ id: 1, text: '8' }, { id: 2, text: '16' }, { id: 3, text: '64' }, { id: 4, text: '256' }],
        correctId: 4,
        explanation: { ar: 'القانون 2^(2^n). لـ 3 متغيرات: 2^3 = 8، ثم 2^8 = 256.', en: 'Formula is 2^(2^n). n=3 gives 2^8 = 256.' }
      },
      {
        type: 'mcq',
        text: { ar: 'بتبسيط العبارة البولية (x + xy)، نحصل على:', en: 'Simplifying the Boolean expression (x + xy) gives:' },
        options: [{ id: 1, text: 'y' }, { id: 2, text: 'xy' }, { id: 3, text: 'x' }, { id: 4, text: 'x + y' }],
        correctId: 3,
        explanation: { ar: 'قانون الامتصاص (Absorption Law) يثبت أن x + xy = x.', en: 'By Absorption Law, x + xy = x.' }
      },
      {
        type: 'mcq',
        text: { ar: 'بتبسيط العبارة البولية (x + x\'y)، نحصل على:', en: 'Simplifying the Boolean expression (x + x\'y) gives:' },
        options: [{ id: 1, text: 'x' }, { id: 2, text: 'y' }, { id: 3, text: 'x + y' }, { id: 4, text: '1' }],
        correctId: 3,
        explanation: { ar: 'هذه قاعدة مشهورة: x + x\'y = (x + x\')(x + y) = 1(x + y) = x + y.', en: 'Rule: x + x\'y = (x + x\')(x + y) = x + y.' }
      },
      {
        type: 'tf',
        text: { ar: 'بوابة NAND تعتبر Functionally Complete بمفردها.', en: 'The NAND gate alone is Functionally Complete.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 1,
        explanation: { ar: 'بوابات NAND و NOR تكفيان لبناء أي دالة بولية بدون بوابات أخرى.', en: 'NAND and NOR gates can independently build any logic function.' }
      },
      {
        type: 'mcq',
        text: { ar: 'كم عدد المصطلحات الصغرى (Minterms) لدالة بولية من 4 متغيرات؟', en: 'How many minterms are there for a Boolean function of 4 variables?' },
        options: [{ id: 1, text: '4' }, { id: 2, text: '8' }, { id: 3, text: '16' }, { id: 4, text: '256' }],
        correctId: 3,
        explanation: { ar: 'عدد المصطلحات الصغرى هو 2^n. لـ 4 متغيرات: 2^4 = 16.', en: 'Minterms count is 2^n. 2^4 = 16.' }
      },
      {
        type: 'mcq',
        text: { ar: 'حسب قانون دي مورغان في الجبر البولي، العبارة (xy)\' تكافئ:', en: 'According to De Morgan\'s Law in Boolean algebra, (xy)\' is equivalent to:' },
        options: [{ id: 1, text: 'x\'y\'' }, { id: 2, text: 'x\' + y\'' }, { id: 3, text: 'x + y' }, { id: 4, text: '(x+y)\'' }],
        correctId: 2,
        explanation: { ar: 'نفي الضرب (AND) يعطي جمع (OR) المنفيات.', en: 'Complement of a product is the sum of the complements.' }
      }
    ]
  },
  {
    id: 2,
    title: { ar: 'الفصل الثاني: المجموعات والدوال (Sets and Functions)', en: 'Chapter 2: Sets, Functions, Sequences' },
    group: 'A',
    content: {
      full: {
        ar: `المجموعات (Sets):
• مجموعة القوة P(A): حجمها 2^n.
• الجداء الديكارتي (A×B): عناصره أزواج مرتبة.

الدوال (Functions):
• متباينة (Injective / One-to-One): لا يوجد مدخلان لهما نفس المخرج. f(a) = f(b) → a = b.
• شاملة (Surjective / Onto): المدى يساوي المجال المقابل بالكامل.
• تقابلية (Bijective): متباينة وشاملة. ولها معكوس.

المتتاليات (Sequences):
• حسابية (Arithmetic): نجمع ثابت d. a_n = a + nd.
• هندسية (Geometric): نضرب بثابت r. a_n = a × r^n.`,
        en: `Sets:
• Power Set P(A): Cardinality is 2^n.
• Cartesian Product (A×B): Set of ordered pairs.

Functions:
• Injective (One-to-One): Every input maps to a unique output.
• Surjective (Onto): Range covers the entire codomain.
• Bijective: Both injective and surjective. Invertible.

Sequences:
• Arithmetic: Add common difference d.
• Geometric: Multiply by common ratio r.`
      },
      summary: {
        ar: 'مجموعة القوة: 2^n عنصر. الدالة التقابلية (Bijective): متباينة + شاملة. المتتالية الهندسية: نضرب بقيمة ثابتة.',
        en: 'Power set: 2^n elements. Bijective function: 1-to-1 + Onto. Geometric sequence multiplies by ratio r.'
      }
    },
    visuals: [],
    questions: [
      {
        type: 'mcq',
        text: { ar: 'حجم مجموعة القوة P(A) إذا كان |A| = 5 هو:', en: 'The cardinality of the power set P(A) if |A| = 5 is:' },
        options: [{ id: 1, text: '5' }, { id: 2, text: '10' }, { id: 3, text: '25' }, { id: 4, text: '32' }],
        correctId: 4,
        explanation: { ar: 'حجم مجموعة القوة يُحسب بـ 2^n. إذن 2^5 = 32.', en: 'Calculated as 2^n. 2^5 = 32.' }
      },
      {
        type: 'mcq',
        text: { ar: 'الدالة التي يكون فيها كل عنصر في المجال المقابل مرتبطاً بعنصر واحد على الأقل تسمى:', en: 'A function where the range equals the codomain is called:' },
        options: [{ id: 1, text: 'Injective (One-to-one)' }, { id: 2, text: 'Surjective (Onto)' }, { id: 3, text: 'Inverse' }, { id: 4, text: 'Partial' }],
        correctId: 2,
        explanation: { ar: 'هذا هو تعريف الدالة الشاملة (Surjective).', en: 'This defines a Surjective (Onto) function.' }
      },
      {
        type: 'tf',
        text: { ar: 'المتتالية 2, 4, 8, 16, ... هي متتالية هندسية (Geometric Sequence).', en: 'The sequence 2, 4, 8, 16, ... is a Geometric Sequence.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 1,
        explanation: { ar: 'صحيح، لأننا نضرب في ثابت (2) في كل مرة.', en: 'True, we multiply by a common ratio of 2.' }
      },
      {
        type: 'tf',
        text: { ar: 'حجم المجموعة الفارغة ∅ هو 1.', en: 'The cardinality of the empty set ∅ is 1.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 2,
        explanation: { ar: 'حجم المجموعة الفارغة هو 0.', en: 'The cardinality of an empty set is 0.' }
      },
      {
        type: 'mcq',
        text: { ar: 'إذا كانت f دالة تقابلية (Bijective)، فهذا يعني حتماً أنها:', en: 'If f is a Bijective function, this means it is:' },
        options: [{ id: 1, text: 'Injective only' }, { id: 2, text: 'Surjective only' }, { id: 3, text: 'Injective AND Surjective' }, { id: 4, text: 'Neither' }],
        correctId: 3,
        explanation: { ar: 'التقابل (Bijection) يعني التباين والشمول معاً.', en: 'Bijection requires both One-to-one and Onto properties.' }
      },
      {
        type: 'mcq',
        text: { ar: 'إذا كان A = {1,2} و B = {a,b}، فكم عدد عناصر A × B؟', en: 'If A = {1,2} and B = {a,b}, what is the cardinality of A × B?' },
        options: [{ id: 1, text: '2' }, { id: 2, text: '4' }, { id: 3, text: '8' }, { id: 4, text: '16' }],
        correctId: 2,
        explanation: { ar: '|A × B| = |A| × |B| = 2 × 2 = 4.', en: '|A × B| = |A| × |B| = 2 × 2 = 4.' }
      }
    ]
  },
  {
    id: 3,
    title: { ar: 'الفصل الثالث: الخوارزميات (Algorithms)', en: 'Chapter 3: Algorithms' },
    group: 'A',
    content: {
      full: {
        ar: `الخوارزميات (Algorithms):
• البحث الخطي (Linear Search): يبحث عنصراً تلو الآخر. لا يشترط ترتيب المصفوفة.
• البحث الثنائي (Binary Search): يشترط أن تكون المصفوفة مرتبة (Sorted). يستبعد النصف في كل خطوة.
• الترتيب بالفقاعة (Bubble Sort): يقارن ويبدل المتجاورين. تعقيده O(n^2).
• الترتيب بالإدراج (Insertion Sort): يضع العنصر في مكانه الصحيح في الجزء المرتب. تعقيده O(n^2).

تعقيد الوقت (Time Complexity):
• Big-O (O): الحد الأعلى (Upper bound) / Worst case. لكثيرات الحدود نأخذ المتغير ذو الأُس الأكبر.
• Big-Omega (Ω): الحد الأدنى / Best case.
• Big-Theta (Θ): الحد الدقيق (Tight bound).`,
        en: `Algorithms:
• Linear Search: Checks sequentially. List does NOT need to be sorted.
• Binary Search: List MUST be sorted. Halves the search space per step.
• Bubble Sort: Repeatedly swaps adjacent out-of-order elements. O(n^2).
• Insertion Sort: Builds sorted array one element at a time. O(n^2).

Time Complexity:
• Big-O: Upper bound / Worst case. For polynomials, take highest degree.
• Big-Omega (Ω): Lower bound / Best case.
• Big-Theta (Θ): Tight bound.`
      },
      summary: {
        ar: 'البحث الثنائي يحتاج مصفوفة مرتبة ويقصها للنصف. الخطي لا يحتاج ترتيب. Bubble/Insertion تعقيدهم O(n^2). Big-O تمثل أسوأ حالة.',
        en: 'Binary search needs sorted array. Linear does not. Bubble/Insertion are O(n^2). Big-O represents worst-case upper bound.'
      }
    },
    visuals: [],
    questions: [
      {
        type: 'tf',
        text: { ar: 'البحث الخطي (Linear Search) يشترط أن تكون المصفوفة مرتبة تصاعدياً.', en: 'Linear Search requires the list to be sorted in ascending order.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 2,
        explanation: { ar: 'البحث الخطي يفحص العناصر واحداً تلو الآخر ولا يحتاج لترتيب. البحث الثنائي هو الذي يشترط الترتيب.', en: 'Linear search iterates sequentially and does not need sorting. Binary search needs sorting.' }
      },
      {
        type: 'mcq',
        text: { ar: 'في تمثيل Big-O، التعقيد الزمني للدالة f(x) = 5x³ + 2x² + 7x هو:', en: 'In Big-O notation, the time complexity of f(x) = 5x³ + 2x² + 7x is:' },
        options: [{ id: 1, text: 'O(x)' }, { id: 2, text: 'O(x²)' }, { id: 3, text: 'O(x³)' }, { id: 4, text: 'O(x⁴)' }],
        correctId: 3,
        explanation: { ar: 'نأخذ الحد ذو الأُس الأكبر لتحديد الـ Big-O.', en: 'We take the highest degree term for Big-O polynomial complexity.' }
      },
      {
        type: 'mcq',
        text: { ar: 'أي خوارزمية ترتيب تعمل عن طريق التبديل المتكرر للعناصر المتجاورة؟', en: 'Which sorting algorithm repeatedly swaps adjacent elements that are out of order?' },
        options: [{ id: 1, text: 'Binary Sort' }, { id: 2, text: 'Bubble Sort' }, { id: 3, text: 'Insertion Sort' }, { id: 4, text: 'Linear Sort' }],
        correctId: 2,
        explanation: { ar: 'الترتيب بالفقاعة (Bubble Sort) سمي بذلك لتبديله المستمر للمتجاورين.', en: 'Bubble Sort works by "bubbling up" elements through adjacent swaps.' }
      },
      {
        type: 'mcq',
        text: { ar: 'رمز Big-Omega (Ω) يُستخدم لتمثيل:', en: 'The Big-Omega (Ω) notation is used to represent:' },
        options: [{ id: 1, text: 'Upper bound (Worst case)' }, { id: 2, text: 'Lower bound (Best case)' }, { id: 3, text: 'Average case' }, { id: 4, text: 'Tight bound' }],
        correctId: 2,
        explanation: { ar: 'أوميغا تمثل الحد الأدنى (أفضل حالة).', en: 'Big-Omega gives the lower bound (best case scenario).' }
      },
      {
        type: 'tf',
        text: { ar: 'خوارزمية البحث الثنائي (Binary Search) تقسم مجال البحث للنصف في كل خطوة.', en: 'Binary Search halves the search space in each step.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 1,
        explanation: { ar: 'هذه هي قوة البحث الثنائي التي تجعل تعقيده O(log n).', en: 'This is the core mechanic that makes it highly efficient O(log n).' }
      },
      {
        type: 'mcq',
        text: { ar: 'ما هو تعقيد أسوأ حالة لخوارزمية Insertion Sort؟', en: 'What is the worst-case time complexity of Insertion Sort?' },
        options: [{ id: 1, text: 'O(n)' }, { id: 2, text: 'O(n log n)' }, { id: 3, text: 'O(n²)' }, { id: 4, text: 'O(n³)' }],
        correctId: 3,
        explanation: { ar: 'مثل Bubble Sort، التعقيد في أسوأ حالة هو تربيعي.', en: 'Like Bubble Sort, its worst-case complexity is quadratic O(n²).' }
      }
    ]
  },
  {
    id: 4,
    title: { ar: 'الفصل الرابع: نظرية الأعداد (Number Theory)', en: 'Chapter 4: Number Theory' },
    group: 'A',
    content: {
      full: {
        ar: `قابلية القسمة (Divisibility):
• a | b تعني يوجد c بحيث b = a × c.

خوارزمية القسمة (Division Algorithm):
• a = dq + r (حيث d المقسوم عليه، q الناتج، r الباقي). الشرط الهام: 0 ≤ r < d.

الحساب المعياري (Modular Arithmetic):
• التطابق a ≡ b (mod m) يعني أن m يقسم (a - b). كلاهما له نفس الباقي عند قسمته على m.
• خصائص التطابق تدعم الجمع والضرب: (a×c) ≡ (b×d) (mod m).

الأعداد الأولية (Primes):
• العدد الأولي له قاسمان فقط: 1 ونفسه.
• 2 هو العدد الأولي الزوجي الوحيد.
• خوارزمية إقليدس تستخدم لإيجاد القاسم المشترك الأكبر (GCD).`,
        en: `Divisibility:
• a | b means b = a × c.

Division Algorithm:
• a = dq + r (d: divisor, q: quotient, r: remainder). Crucial condition: 0 ≤ r < d.

Modular Arithmetic:
• a ≡ b (mod m) means m divides (a - b). They have the same remainder.
• Supports addition and multiplication modulo m.

Primes:
• Primes only divisible by 1 and themselves.
• 2 is the ONLY even prime number.
• Euclidean algorithm finds GCD efficiently.`
      },
      summary: {
        ar: 'القسمة a|b تعني b=ac. التطابق a ≡ b (mod m) تعني البواقي متساوية. 2 هو الأولي الزوجي الوحيد. شرط الباقي: 0 ≤ r < d.',
        en: 'Division a|b means b=ac. Congruence a ≡ b (mod m) means same remainders. 2 is only even prime. Remainder condition: 0 ≤ r < d.'
      }
    },
    visuals: [],
    questions: [
      {
        type: 'tf',
        text: { ar: 'كل عدد أولي (Prime number) هو بالضرورة عدد فردي (Odd).', en: 'Every prime number is necessarily an odd number.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 2,
        explanation: { ar: 'الرقم 2 هو عدد زوجي وأولي.', en: '2 is an even prime number.' }
      },
      {
        type: 'mcq',
        text: { ar: 'خوارزمية إقليدس (Euclidean algorithm) تُستخدم بشكل أساسي لإيجاد:', en: 'The Euclidean algorithm is primarily used to find:' },
        options: [{ id: 1, text: 'LCM' }, { id: 2, text: 'Prime factorization' }, { id: 3, text: 'GCD (Greatest Common Divisor)' }, { id: 4, text: 'Remainders' }],
        correctId: 3,
        explanation: { ar: 'هي أسرع خوارزمية كلاسيكية لحساب القاسم المشترك الأكبر.', en: 'It is the standard efficient algorithm for computing the Greatest Common Divisor.' }
      },
      {
        type: 'mcq',
        text: { ar: 'حاصل ضرب التطابقين 7 ≡ 2 (mod 5) و 11 ≡ 1 (mod 5) هو:', en: 'The product of congruences 7 ≡ 2 (mod 5) and 11 ≡ 1 (mod 5) is:' },
        options: [{ id: 1, text: '18 ≡ 3 (mod 5)' }, { id: 2, text: '77 ≡ 2 (mod 5)' }, { id: 3, text: '77 ≡ 3 (mod 5)' }, { id: 4, text: '192 ≡ 2 (mod 5)' }],
        correctId: 2,
        explanation: { ar: 'نضرب الأطراف: 7×11 = 77، و 2×1 = 2. إذن 77 ≡ 2 (mod 5).', en: 'Multiply sides: 7×11 = 77, 2×1 = 2. Thus 77 ≡ 2 (mod 5).' }
      },
      {
        type: 'mcq',
        text: { ar: 'في خوارزمية القسمة a = dq + r، ما هو الشرط الصحيح للباقي r؟', en: 'In the division algorithm a = dq + r, what is the correct condition for the remainder r?' },
        options: [{ id: 1, text: 'r > d' }, { id: 2, text: '0 < r ≤ d' }, { id: 3, text: '0 ≤ r < d' }, { id: 4, text: 'r = 0 always' }],
        correctId: 3,
        explanation: { ar: 'الباقي يجب أن يكون موجباً أو صفراً، ودائماً أصغر من المقسوم عليه d.', en: 'Remainder must be non-negative and strictly less than the divisor.' }
      },
      {
        type: 'mcq',
        text: { ar: 'حل التطابق 15 ≡ x (mod 4) لأصغر قيمة موجبة لـ x:', en: 'Solving 15 ≡ x (mod 4) for the smallest non-negative x yields:' },
        options: [{ id: 1, text: '0' }, { id: 2, text: '1' }, { id: 3, text: '2' }, { id: 4, text: '3' }],
        correctId: 4,
        explanation: { ar: 'بقسمة 15 على 4 يكون الناتج 3 والباقي 3. x يمثل الباقي.', en: '15 divided by 4 leaves a remainder of 3.' }
      },
      {
        type: 'tf',
        text: { ar: 'العبارة 14 ≡ 2 (mod 6) عبارة صحيحة.', en: 'The congruence 14 ≡ 2 (mod 6) is True.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 1,
        explanation: { ar: '6 يقسم (14 - 2)، أي 6 يقسم 12. نعم صحيحة.', en: '6 divides (14 - 2) -> 6 divides 12. True.' }
      }
    ]
  },
  {
    id: 5,
    title: { ar: 'الفصل الخامس: الاستقراء الرياضي والتكرار (Induction & Recursion)', en: 'Chapter 5: Induction and Recursion' },
    group: 'B',
    content: {
      full: {
        ar: `الاستقراء الرياضي الضعيف (Weak Induction):
لإثبات صحة العبارات للأعداد الصحيحة الموجبة P(n):
1. الأساس (Basis Step): نثبت صحتها لـ n=1.
2. الفرضية (Hypothesis): نفرض P(k) صحيحة.
3. الخطوة (Inductive Step): نثبت P(k+1) باستخدام الفرضية.

الاستقراء القوي (Strong Induction):
• الاختلاف الجوهري: في الفرضية، نفرض صحة جميع الخطوات السابقة من البداية وحتى k (أي P(1) ∧ P(2) ∧ ... ∧ P(k)). ثم نثبت لـ k+1.

التعريف التكراري (Recursive Definitions):
• تتطلب Basis Step (تحديد نقطة انطلاق مثل f(0)=1).
• وتتطلب Recursive Step (قاعدة حساب القيمة من القيم السابقة).`,
        en: `Weak Mathematical Induction:
Proves propositions for ALL positive integers P(n).
1. Basis Step: Prove true for n=1.
2. Hypothesis: Assume true for an arbitrary k.
3. Step: Prove true for k+1 using the hypothesis.

Strong Induction:
• Key difference: Assume truth of ALL previous cases up to k (P(1) ∧ ... ∧ P(k)), then prove for k+1.

Recursive Definitions:
• Needs a Basis Step (e.g., f(0)=1).
• Needs a Recursive Step (rule relying on previous values).`
      },
      summary: {
        ar: 'الاستقراء يطبق على الأعداد الصحيحة الموجبة عبر 3 خطوات: الأساس، الفرضية، الإثبات لـ k+1. الاستقراء القوي يفرض صحة كل ما سبق k.',
        en: 'Induction proves for positive integers via 3 steps: Basis, Hypothesis, Step. Strong induction assumes all previous steps.'
      }
    },
    visuals: [],
    questions: [
      {
        type: 'mcq',
        text: { ar: 'الاستقراء الرياضي يُستخدم لإثبات صحة العبارات لجميع...', en: 'Mathematical induction is used to prove propositions for all...' },
        options: [{ id: 1, text: 'Positive real numbers' }, { id: 2, text: 'Positive integers' }, { id: 3, text: 'All numbers' }, { id: 4, text: 'Odd numbers only' }],
        correctId: 2,
        explanation: { ar: 'الاستقراء يعتمد على العد المنفصل المتسلسل (n إلى n+1)، لذا يطبق حصراً على الأعداد الصحيحة.', en: 'Induction relies on discrete sequential counting steps, applying strictly to integers.' }
      },
      {
        type: 'tf',
        text: { ar: 'الاستقراء القوي (Strong Induction) يتطلب إثبات P(k+1) بناءً على فرضية أن P(k) وحدها صحيحة.', en: 'Strong Induction proves P(k+1) by assuming ONLY P(k) is true.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 2,
        explanation: { ar: 'خطأ. الاستقراء القوي يفرض صحة جميع الحالات السابقة حتى P(k). الاستقراء الضعيف هو من يكتفي بـ P(k).', en: 'False. Strong induction assumes all prior cases P(1)...P(k) are true.' }
      },
      {
        type: 'mcq',
        text: { ar: 'إذا كانت المتتالية معرفة عودياً بـ f(n) = 2f(n-1) + 3، وكان f(0) = 3، فإن f(2) تساوي:', en: 'If f(n) = 2f(n-1) + 3 and f(0) = 3, what is f(2)?' },
        options: [{ id: 1, text: '9' }, { id: 2, text: '12' }, { id: 3, text: '21' }, { id: 4, text: '45' }],
        correctId: 3,
        explanation: { ar: 'f(1) = 2(3)+3 = 9. ثم f(2) = 2(9)+3 = 21.', en: 'First find f(1) = 2(3)+3 = 9. Then f(2) = 2(9)+3 = 21.' }
      },
      {
        type: 'mcq',
        text: { ar: 'الخطوة الأولى في برهان الاستقراء تسمى:', en: 'The first step in a proof by induction is called:' },
        options: [{ id: 1, text: 'Inductive Step' }, { id: 2, text: 'Inductive Hypothesis' }, { id: 3, text: 'Basis Step' }, { id: 4, text: 'Recursive Step' }],
        correctId: 3,
        explanation: { ar: 'خطوة الأساس.', en: 'The Basis Step.' }
      },
      {
        type: 'mcq',
        text: { ar: 'أي من التالي يُعتبر تعريفاً عودياً لدالة المضروب f(n) = n! ؟', en: 'Which of the following is the recursive definition of the factorial function f(n) = n! ?' },
        options: [{ id: 1, text: 'f(n) = f(n-1) + n' }, { id: 2, text: 'f(n) = n × f(n-1)' }, { id: 3, text: 'f(n) = 2f(n-1)' }, { id: 4, text: 'f(n) = f(n-1) / n' }],
        correctId: 2,
        explanation: { ar: 'المضروب يُعرف بأن n! = n × (n-1)!', en: 'Factorial is defined as n! = n × (n-1)!' }
      },
      {
        type: 'tf',
        text: { ar: 'تعريف الدالة العودية يفتقر للقاعدة الأساسية (Basis Step) ويكون صحيحاً.', en: 'A recursive definition lacks a Basis Step and is still valid.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 2,
        explanation: { ar: 'أي دالة عودية يجب أن تملك Basis step كنقطة توقف وإلا ستستمر للما لا نهاية.', en: 'A recursive definition must have a Basis Step to act as a stopping condition.' }
      }
    ]
  },
  {
    id: 6,
    title: { ar: 'الفصل السادس: العد (Counting)', en: 'Chapter 6: Counting' },
    group: 'B',
    content: {
      full: {
        ar: `قواعد العد الأساسية:
• قاعدة الضرب (Product Rule): مهام مجتمعة معاً (وَ - AND)، نضربها.
• قاعدة الجمع (Sum Rule): مهام مستقلة (أو - OR)، نجمعها.

مبدأ برج الحمام (Pigeonhole Principle):
• إذا وُضع (k + 1) عنصر في (k) صناديق، يجب أن يحتوي صندوق واحد على عنصرين على الأقل.

التباديل والتوافيق (Permutations & Combinations):
• التباديل P(n, r): الترتيب "مهم" (ترتيب أحرف، كلمات مرور، لجان بمناصب). P(n,r) = n! / (n-r)!
• التوافيق C(n, r): الترتيب "غير مهم" (اختيار فريق بدون مناصب). C(n,r) = n! / (r!(n-r)!)
• عدد السلاسل الثنائية (Bit strings) بطول n هو 2^n.
• الترتيب الدائري (Circular arrangements) لـ n من العناصر هو: (n - 1)!
• التباديل مع أحرف مكررة: n! / (n1! × n2! × ...)`,
        en: `Basic Rules:
• Product Rule (AND): Tasks combined simultaneously multiply.
• Sum Rule (OR): Mutually exclusive tasks add.

Pigeonhole Principle:
• Placing k+1 items into k boxes guarantees at least one box has 2+ items.

Permutations & Combinations:
• Permutations P(n, r): Order Matters (passwords, ranked committees).
• Combinations C(n, r): Order Doesn't Matter (selecting a group).
• Bit strings of length n = 2^n.
• Circular arrangements of n items = (n - 1)!
• Permutations with identical items: n! / (n1! × n2! × ...)`
      },
      summary: {
        ar: 'الترتيب مهم = تباديل P. الترتيب غير مهم = توافيق C. السلاسل الثنائية 2^n. ترتيب دائري (n-1)!. مبدأ برج الحمام يجبر التشارك.',
        en: 'Order matters = Permutations P. Order doesn\'t matter = Combinations C. Bit strings 2^n. Circular (n-1)!. Pigeonhole forces sharing.'
      }
    },
    visuals: [],
    questions: [
      {
        type: 'mcq',
        text: { ar: 'طريقة اختيار فريق عمل مكون من 5 أفراد من أصل 15 شخص (الترتيب غير مهم) تُحسب باستخدام:', en: 'Choosing a team of 5 people out of 15 (order does not matter) is calculated using:' },
        options: [{ id: 1, text: 'Product Rule' }, { id: 2, text: 'Permutations P(15,5)' }, { id: 3, text: 'Combinations C(15,5)' }, { id: 4, text: 'Pigeonhole' }],
        correctId: 3,
        explanation: { ar: 'بما أن الترتيب غير مهم (لا توجد مناصب)، نستخدم التوافيق C.', en: 'Since roles aren\'t specific, order doesn\'t matter. Use Combinations C.' }
      },
      {
        type: 'mcq',
        text: { ar: 'بكم طريقة يمكن ترتيب 5 أشخاص حول طاولة دائرية؟', en: 'In how many ways can 5 people be seated around a circular table?' },
        options: [{ id: 1, text: '5!' }, { id: 2, text: '4!' }, { id: 3, text: '5^5' }, { id: 4, text: '25' }],
        correctId: 2,
        explanation: { ar: 'قانون الترتيب الدائري هو (n-1)!. إذن 4! = 24 طريقة.', en: 'Circular arrangement formula is (n-1)!. Here 4! = 24.' }
      },
      {
        type: 'tf',
        text: { ar: 'إذا كان لديك 42 طائراً و 41 غصناً، فسيكون هناك غصن واحد على الأقل يحمل طائرين.', en: 'If 42 birds share 41 branches, there will be at least 1 branch with 2 birds.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 1,
        explanation: { ar: 'مبدأ برج الحمام الكلاسيكي.', en: 'Classic Pigeonhole Principle (42 > 41).' }
      },
      {
        type: 'mcq',
        text: { ar: 'كم عدد السلاسل الثنائية (Bit Strings) الممكن تكوينها بطول 10؟', en: 'How many bit strings of length 10 can be formed?' },
        options: [{ id: 1, text: '100' }, { id: 2, text: '512' }, { id: 3, text: '1024' }, { id: 4, text: '20' }],
        correctId: 3,
        explanation: { ar: 'القانون 2^n. 2^10 = 1024.', en: 'Formula is 2^n. 2^10 = 1024.' }
      },
      {
        type: 'tf',
        text: { ar: 'التوافيق C(5, 4) تساوي رياضياً C(5, 1).', en: 'The combination C(5, 4) is mathematically equal to C(5, 1).' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 1,
        explanation: { ar: 'التوافيق متماثلة: C(n, r) = C(n, n-r).', en: 'Combinations are symmetric: C(n, r) = C(n, n-r).' }
      },
      {
        type: 'mcq',
        text: { ar: 'إذا أردت السفر من مدينة A إلى B عبر 3 طرق، ومن B إلى C عبر 4 طرق. كم عدد الخيارات من A إلى C؟', en: 'Traveling from A to B has 3 routes, from B to C has 4 routes. Total routes from A to C?' },
        options: [{ id: 1, text: '7' }, { id: 2, text: '12' }, { id: 3, text: '81' }, { id: 4, text: '1' }],
        correctId: 2,
        explanation: { ar: 'قاعدة الضرب (Product Rule): 3 × 4 = 12.', en: 'Product Rule: 3 × 4 = 12.' }
      }
    ]
  },
  {
    id: 8,
    title: { ar: 'الفصل الثامن: تقنيات العد المتقدمة (Advanced Counting Techniques)', en: 'Chapter 8: Advanced Counting Techniques' },
    group: 'B',
    content: {
      full: {
        ar: `علاقات التكرار الخطية المتجانسة (Linear Homogeneous Recurrence Relations):
• المعادلة a_n = c_1 a_{n-1} + c_2 a_{n-2} تُحل عبر المعادلة المميزة (Characteristic Equation) r^2 - c_1 r - c_2 = 0.
• الجذور المميزة (Characteristic roots) نجدها بحل المعادلة التربيعية.
• مثال: a_n = 5a_{n-1} - 6a_{n-2}. المعادلة المميزة هي r^2 - 5r + 6 = 0، جذورها r=2 و r=3. الحل العام: a_n = α_1(2^n) + α_2(3^n).
• الدرجة (Degree) للعلاقة هي أبعد حد سابق يتم استدعاؤه (هنا الدرجة 2).

المعادلات البارزة:
• برج هانوي (Tower of Hanoi): علاقته H_n = 2H_{n-1} + 1. حله المغلق 2^n - 1.

التوافيق مع التكرار ونظرية ذات الحدين (Combinations with Repetition & Binomial):
• التوافيق المسموح فيها التكرار تحسب بـ C(n + r - 1, r).
• في نظرية ذات الحدين، معامل (Coefficient) الحد x^k y^{n-k} في المفكوك (x+y)^n هو C(n, k).`,
        en: `Linear Homogeneous Recurrence Relations:
• Form a_n = c_1 a_{n-1} + c_2 a_{n-2} is solved via characteristic equation r^2 - c_1 r - c_2 = 0.
• Characteristic roots found by solving the quadratic.
• Ex: a_n = 5a_{n-1} - 6a_{n-2} -> r^2 - 5r + 6 = 0, roots 2,3. General solution: a_n = α_1(2^n) + α_2(3^n).
• Degree is how far back it looks (here degree 2).

Famous Models:
• Tower of Hanoi: H_n = 2H_{n-1} + 1. Closed form: 2^n - 1.

Combinations w/ Repetition & Binomial Theorem:
• Combinations with repetition: C(n + r - 1, r).
• Binomial theorem: Coefficient of x^k y^{n-k} in (x+y)^n is C(n, k).`
      },
      summary: {
        ar: 'المعادلة المميزة تُستخرج بنقل الحدود لليسار كـ r. برج هانوي علاقته H_n = 2H_{n-1} + 1 (حله 2^n - 1). توافيق التكرار C(n+r-1, r).',
        en: 'Characteristic equation replaces terms with r. Hanoi relation H_n = 2H_{n-1} + 1 (sol 2^n - 1). Combinations w/ repetition: C(n+r-1, r).'
      }
    },
    visuals: [],
    questions: [
      {
        type: 'mcq',
        text: { ar: 'المعادلة المميزة (Characteristic equation) للعلاقة a_n = 5a_{n-1} - 6a_{n-2} هي:', en: 'The characteristic equation for a_n = 5a_{n-1} - 6a_{n-2} is:' },
        options: [{ id: 1, text: 'r² - 5r + 6 = 0' }, { id: 2, text: 'r² + 5r - 6 = 0' }, { id: 3, text: 'r² - 6r + 5 = 0' }, { id: 4, text: 'r² + 6r - 5 = 0' }],
        correctId: 1,
        explanation: { ar: 'بنقل الحدود للجهة الأخرى تصبح a_n - 5a_{n-1} + 6a_{n-2} = 0 واستبدالها بـ r.', en: 'Move terms left: a_n - 5a_{n-1} + 6a_{n-2} = 0, substitute with r.' }
      },
      {
        type: 'mcq',
        text: { ar: 'ما هي درجة (Degree) علاقة التكرار a_n = 4a_{n-2} ؟', en: 'What is the degree of the recurrence relation a_n = 4a_{n-2} ?' },
        options: [{ id: 1, text: '1' }, { id: 2, text: '2' }, { id: 3, text: '3' }, { id: 4, text: '4' }],
        correctId: 2,
        explanation: { ar: 'الدرجة تتحدد بأبعد حد سابق مطلوب حسابه. هنا رجع خطوتين للخلف a_{n-2}.', en: 'Degree is how far back the relation reaches. Here it goes back 2 steps.' }
      },
      {
        type: 'mcq',
        text: { ar: 'الحل المغلق (Closed-form solution) لمسألة برج هانوي لعدد n أقراص هو:', en: 'The closed-form solution for the Tower of Hanoi with n disks is:' },
        options: [{ id: 1, text: '2^n' }, { id: 2, text: 'n² - 1' }, { id: 3, text: '2^n - 1' }, { id: 4, text: 'n!' }],
        correctId: 3,
        explanation: { ar: 'الحركات تتبع النمط 1، 3، 7، 15.. وهي تطابق 2^n - 1.', en: 'Moves follow 1, 3, 7, 15... perfectly matching 2^n - 1.' }
      },
      {
        type: 'tf',
        text: { ar: 'القانون C(n+r-1, r) يُستخدم لحساب التوافيق عندما يكون التكرار مسموحاً.', en: 'The formula C(n+r-1, r) computes combinations when repetition is allowed.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 1,
        explanation: { ar: 'هذه هي قاعدة Stars and Bars لاختيار r من العناصر مع إمكانية التكرار.', en: 'This is the Stars and Bars theorem for combinations with repetition.' }
      },
      {
        type: 'mcq',
        text: { ar: 'إذا كانت الجذور المميزة لمعادلة هي r=2 و r=-2، فما هو شكل الحل العام؟', en: 'If the characteristic roots are r=2 and r=-2, what is the general solution form?' },
        options: [{ id: 1, text: 'a_n = c_1(2)^n + c_2(2)^n' }, { id: 2, text: 'a_n = c_1(2)^n + c_2(-2)^n' }, { id: 3, text: 'a_n = c_1(4)^n' }, { id: 4, text: 'a_n = (2)^n - (-2)^n' }],
        correctId: 2,
        explanation: { ar: 'الحل العام يأخذ شكل الثوابت مضروبة في الجذور أس n.', en: 'General solution is a sum of constants multiplied by roots to the power of n.' }
      },
      {
        type: 'mcq',
        text: { ar: 'معامل (Coefficient) الحد x⁴ y⁶ في المفكوك (x+y)¹⁰ هو:', en: 'The coefficient of x⁴ y⁶ in the expansion of (x+y)¹⁰ is:' },
        options: [{ id: 1, text: 'C(10, 4)' }, { id: 2, text: 'C(10, 10)' }, { id: 3, text: 'P(10, 4)' }, { id: 4, text: '10!' }],
        correctId: 1,
        explanation: { ar: 'حسب نظرية ذات الحدين المعامل هو C(n, k). هنا n=10 و k=4 (أو 6).', en: 'By Binomial Theorem, the coefficient is C(n, k). C(10, 4) = C(10, 6).' }
      }
    ]
  },
  {
    id: 9,
    title: { ar: 'الفصل التاسع: العلاقات (Relations)', en: 'Chapter 9: Relations' },
    group: 'B',
    content: {
      full: {
        ar: `خصائص العلاقات (Properties of Relations):
1. انعكاسية (Reflexive): كل عنصر مرتبط بنفسه. (القطر الرئيسي في المصفوفة وحدات 1).
2. تماثلية (Symmetric): aRb ↔ bRa. (المصفوفة متماثلة حول القطر). (الأسهم متبادلة بالرسم).
3. مضادة للتماثل (Antisymmetric): aRb ∧ bRa → a=b. (يُمنع وجود أسهم متبادلة بين نقطتين مختلفتين).
4. متعدية (Transitive): aRb ∧ bRc → aRc.

تصنيفات هامة:
• علاقة التكافؤ (Equivalence Relation): يجب أن تكون (انعكاسية، وتماثلية، ومتعدية).
• الترتيب الجزئي (Poset): يجب أن تكون (انعكاسية، ومضادة للتماثل، ومتعدية). تُرسم بمخطط هاس (Hasse).

تمثيل العلاقات:
• المصفوفات (Matrices): 1 يوجد علاقة، 0 لا يوجد.
• الرسوم الموجهة (Directed Graphs): العقد تمثل العناصر، والأسهم الموجهة تمثل العلاقة. (العلاقة الانعكاسية تظهر كـ Loop).`,
        en: `Properties of Relations:
1. Reflexive: Every element relates to itself (Main diagonal of matrix is all 1s).
2. Symmetric: aRb ↔ bRa. Matrix is symmetric. Two-way arrows in digraph.
3. Antisymmetric: aRb ∧ bRa → a=b. No two-way arrows between distinct nodes.
4. Transitive: aRb ∧ bRc → aRc.

Key Types:
• Equivalence Relation: Reflexive, Symmetric, Transitive.
• Partial Order (Poset): Reflexive, Antisymmetric, Transitive. (Hasse diagram).

Representations:
• Matrices: 1 for relation, 0 for none.
• Directed Graphs: Nodes are elements, directed edges are relations. Reflexive = Loop.`
      },
      summary: {
        ar: 'التكافؤ = انعكاسية + تماثلية + متعدية. الترتيب (Poset) = انعكاسية + مضادة تماثل + متعدية. الانعكاسية قطرها 1 وبها Loops.',
        en: 'Equivalence = Reflexive + Symmetric + Transitive. Poset = Reflexive + Antisymmetric + Transitive. Reflexive has 1s diagonal and Loops.'
      }
    },
    visuals: [
      {
        id: 'digraph',
        title: { ar: 'الرسم الموجه والعلاقات', en: 'Directed Graphs and Relations' },
        desc: { 
          ar: 'الحلقة (Loop) على العقدة تعني علاقة انعكاسية (Reflexive). السهم المزدوج بين عقدتين يعني علاقة تماثلية (Symmetric). غياب الأسهم المزدوجة يدعم مضادة التماثل.', 
          en: 'A loop means a Reflexive relation. A double arrow between nodes means Symmetric. Absence of double arrows supports Antisymmetric.' 
        }
      }
    ],
    questions: [
      {
        type: 'mcq',
        text: { ar: 'مصفوفة العلاقة الانعكاسية (Reflexive) يجب أن تحتوي في قطرها الرئيسي على:', en: 'The matrix of a Reflexive relation must have on its main diagonal:' },
        options: [{ id: 1, text: 'Only 0s' }, { id: 2, text: 'Mix of 0s and 1s' }, { id: 3, text: 'Only 1s' }, { id: 4, text: 'Negative numbers' }],
        correctId: 3,
        explanation: { ar: 'لأن كل عنصر a مرتبط بنفسه (a,a)، فقيمة الخلايا القطرية يجب أن تكون 1.', en: 'Since (a,a) must exist for all a, diagonal entries must be 1.' }
      },
      {
        type: 'mcq',
        text: { ar: 'علاقة التكافؤ (Equivalence Relation) يجب أن تكون:', en: 'An Equivalence Relation must be:' },
        options: [{ id: 1, text: 'Reflexive, Symmetric, Transitive' }, { id: 2, text: 'Reflexive, Antisymmetric, Transitive' }, { id: 3, text: 'Irreflexive, Symmetric, Transitive' }, { id: 4, text: 'Reflexive only' }],
        correctId: 1,
        explanation: { ar: 'التكافؤ يبنى على التماثل والتعدي والانعكاس.', en: 'Equivalence requires Reflexive, Symmetric, and Transitive.' }
      },
      {
        type: 'mcq',
        text: { ar: 'الترتيب الجزئي (Poset) يختلف عن التكافؤ في كونه يتطلب خاصية:', en: 'Partial Ordering (Poset) differs from equivalence as it requires:' },
        options: [{ id: 1, text: 'Symmetric' }, { id: 2, text: 'Antisymmetric' }, { id: 3, text: 'Irreflexive' }, { id: 4, text: 'Not transitive' }],
        correctId: 2,
        explanation: { ar: 'الترتيب يمنع الأسهم المتبادلة بين العناصر المختلفة، لذا يتطلب Antisymmetric.', en: 'Orderings prohibit two-way loops between distinct elements (Antisymmetric).' }
      },
      {
        type: 'tf',
        text: { ar: 'إذا كان aRb و bRa يؤدي حتماً إلى a=b، فإن العلاقة تماثلية (Symmetric).', en: 'If aRb and bRa implies a=b, then the relation is Symmetric.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 2,
        explanation: { ar: 'خطأ. هذا هو تعريف العلاقة المضادة للتماثل (Antisymmetric).', en: 'False. This defines an Antisymmetric relation.' }
      },
      {
        type: 'mcq',
        text: { ar: 'في الرسم الموجه (Directed Graph)، ما الذي يمثل العلاقة الانعكاسية (Reflexive)؟', en: 'In a directed graph, what visually represents a Reflexive relation?' },
        options: [{ id: 1, text: 'Straight line' }, { id: 2, text: 'Loop on every vertex' }, { id: 3, text: 'Two-way arrow' }, { id: 4, text: 'No edges' }],
        correctId: 2,
        explanation: { ar: 'الانعكاسية تعني أن كل عنصر مرتبط بنفسه، فتُرسم كحلقة مغلقة (Loop) على جميع العقد.', en: 'Reflexive means every element maps to itself, represented by loops on all vertices.' }
      },
      {
        type: 'tf',
        text: { ar: 'العلاقة يمكن أن تكون تماثلية (Symmetric) ومضادة للتماثل (Antisymmetric) في نفس الوقت.', en: 'A relation can be both Symmetric and Antisymmetric at the same time.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 1,
        explanation: { ar: 'نعم ممكن، مثل علاقة التساوي تماماً (المصفوفة تحتوي 1 فقط على القطر والباقي أصفار).', en: 'True. Example: Equality relation (diagonal matrix with 1s and 0s elsewhere).' }
      }
    ]
  },
  {
    id: 10,
    title: { ar: 'الفصل العاشر: الرسوم البيانية (Graphs)', en: 'Chapter 10: Graphs' },
    group: 'B',
    content: {
      full: {
        ar: `الرسم البسيط وغيره (Graph Types):
• الرسم البسيط (Simple Graph): لا حلقات (No loops) ولا حواف مكررة (No multiple edges).
• الرسم الموجه (Directed): له اتجاه (In-degree و Out-degree).
• تأثير الحلقة (Loop Contribution):
  - في غير الموجه: تضيف 2 للدرجة الكلية.
  - في الموجه: تضيف 1 للـ in-degree و 1 للـ out-degree.

نظرية المصافحة (Handshaking Theorem):
• مجموع درجات جميع العقد = ضعف الحواف (2e). لذا المجموع دائماً رقم زوجي!

عائلات الرسوم الهامة:
• الرسم الكامل (Complete Graph K_n): كل عقدتين متصلتان. عدد حوافه n(n-1)/2.
• رسم الدورة (Cycle C_n): حلقة مغلقة من العقد. يكون ثنائي التجزئة (Bipartite) فقط إذا كان n عدداً زوجياً.

مسارات أويلر وهاملتون (Euler & Hamilton):
• دائرة أويلر (Euler Circuit): تمر بجميع الحواف (Edges) مرة واحدة. تحدث فقط إذا كانت كل الرؤوس درجاتها زوجية.
• دائرة هاملتون (Hamilton Circuit): تمر بجميع الرؤوس (Vertices) مرة واحدة.`,
        en: `Graph Types & Degrees:
• Simple Graph: No loops, no multiple edges.
• Loop Contribution:
  - Undirected: Contributes 2 to the degree.
  - Directed: Contributes 1 to in-degree, 1 to out-degree.

Handshaking Theorem:
• Sum of all degrees = 2 × Edges (2e). Sum is ALWAYS EVEN!

Important Graph Families:
• Complete Graph (K_n): Every pair connected. Edges = n(n-1)/2.
• Cycle Graph (C_n): Closed ring. Bipartite ONLY if n is even.

Euler & Hamilton:
• Euler Circuit: Visits every EDGE exactly once. Requires all vertices to have EVEN degree.
• Hamilton Circuit: Visits every VERTEX exactly once.`
      },
      summary: {
        ar: 'مجموع الدرجات = 2e (زوجي). الحلقة (Loop) تعطي 2. أويلر يمسح الحواف (يتطلب درجات زوجية)، هاملتون يمسح الرؤوس. K_n رسم كامل.',
        en: 'Sum of degrees = 2e (Even). Loop adds 2. Euler traverses EDGES (needs even degrees), Hamilton traverses VERTICES.'
      }
    },
    visuals: [
      {
        id: 'simple-graph',
        title: { ar: 'الرسم البسيط', en: 'Simple Graph' },
        desc: { ar: 'لا حلقات، لا حواف مكررة.', en: 'No loops, no multiple edges.' }
      },
      {
        id: 'complete-graph',
        title: { ar: 'الرسم الكامل K₄', en: 'Complete Graph K₄' },
        desc: { ar: 'كل الرؤوس متصلة ببعضها بشكل مباشر.', en: 'Every node is directly connected to all other nodes.' }
      },
      {
        id: 'bipartite-graph',
        title: { ar: 'ثنائي التجزئة Bipartite', en: 'Bipartite Graph' },
        desc: { ar: 'الرؤوس مفصولة لمجموعتين، الحواف تعبر بينهما فقط.', en: 'Vertices separated into two groups, edges only cross between them.' }
      }
    ],
    questions: [
      {
        type: 'mcq',
        text: { ar: 'في الرسم غير الموجه (Undirected Graph)، الحلقة (Loop) الواحدة تضيف لدرجة العقدة بمقدار:', en: 'In an undirected graph, a single loop contributes to the vertex degree by:' },
        options: [{ id: 1, text: '1' }, { id: 2, text: '2' }, { id: 3, text: '0' }, { id: 4, text: 'Depends on the graph' }],
        correctId: 2,
        explanation: { ar: 'في الرسم غير الموجه، حافة الحلقة تخرج من العقدة وتعود إليها، فتحتسب مرتين.', en: 'The edge leaves and enters the same vertex, counting twice.' }
      },
      {
        type: 'mcq',
        text: { ar: 'دائرة أويلر (Euler Circuit) تشترط المرور عبر جميع الـ...', en: 'An Euler Circuit requires traversing every...' },
        options: [{ id: 1, text: 'Vertices only' }, { id: 2, text: 'Edges exactly once' }, { id: 3, text: 'Edges twice' }, { id: 4, text: 'Connected components' }],
        correctId: 2,
        explanation: { ar: 'أويلر يهتم بمسح كل حافة (Edge) لمرة واحدة والعودة لنقطة البداية.', en: 'Euler cares about traversing every EDGE exactly once.' }
      },
      {
        type: 'tf',
        text: { ar: 'رسم الدورة (Cycle Graph) المُسمى C_n يكون ثنائي التجزئة (Bipartite) دائماً لجميع قيم n.', en: 'The Cycle graph C_n is always Bipartite for all values of n.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 2,
        explanation: { ar: 'يكون ثنائي التجزئة فقط إذا كانت n عدداً زوجياً.', en: 'It is bipartite ONLY if n is an EVEN number.' }
      },
      {
        type: 'mcq',
        text: { ar: 'إذا كان مجموع درجات الرؤوس في رسم بياني هو 14، فكم عدد الحواف (Edges)؟', en: 'If the sum of degrees of all vertices is 14, how many edges are there?' },
        options: [{ id: 1, text: '14' }, { id: 2, text: '28' }, { id: 3, text: '7' }, { id: 4, text: 'Impossible to know' }],
        correctId: 3,
        explanation: { ar: 'حسب نظرية المصافحة Sum = 2e، إذن 14 = 2e، ومنه e = 7.', en: 'Sum = 2e -> 14 = 2e -> e = 7.' }
      },
      {
        type: 'mcq',
        text: { ar: 'الرسم البياني البسيط (Simple Graph) يمنع تواجد:', en: 'A Simple Graph explicitly forbids:' },
        options: [{ id: 1, text: 'Cycles' }, { id: 2, text: 'Loops and Multiple edges' }, { id: 3, text: 'Isolated vertices' }, { id: 4, text: 'Odd degrees' }],
        correctId: 2,
        explanation: { ar: 'الرسم البسيط خالي من الحلقات والحواف المكررة.', en: 'No loops and no multiple edges are allowed.' }
      },
      {
        type: 'tf',
        text: { ar: 'الرسم الكامل K_5 يحتوي على 10 حواف.', en: 'The Complete Graph K_5 contains exactly 10 edges.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 1,
        explanation: { ar: 'باستخدام قانون K_n وهو n(n-1)/2. ينتج 5(4)/2 = 10.', en: 'Using n(n-1)/2 -> 5(4)/2 = 10 edges. True.' }
      }
    ]
  },
  {
    id: 11,
    title: { ar: 'الفصل الحادي عشر: الأشجار (Trees)', en: 'Chapter 11: Trees' },
    group: 'B',
    content: {
      full: {
        ar: `خصائص الأشجار (Tree Properties):
• الشجرة: رسم بياني متصل، لا يحتوي على أي دوائر (No simple circuits).
• القاعدة الذهبية: شجرة تحتوي n عقد، تمتلك بالضبط (n - 1) حواف.

الأشجار الجذرية ومسمياتها (Rooted Trees):
• الجذر (Root): العقدة العلوية الأب. الأبناء (Children) والعقد الأشقاء (Siblings).
• الأوراق (Leaves): عقد ليس لها أبناء.
• العقد الداخلية (Internal Vertices): عقد لها ابن واحد على الأقل.
• الارتفاع (Height): أطول مسار من الجذر إلى أي ورقة.

الأشجار التامة (Full m-ary Trees):
• الشجرة m-ary التامة هي التي كل عقدة داخلية فيها لها بالضبط m أبناء.
• إذا كان لدينا i عقد داخلية، فإن:
  - إجمالي العقد = mi + 1
  - عدد الأوراق = (m - 1)i + 1

التجوال (Tree Traversal):
• Preorder: (Root, Left, Right).
• Inorder: (Left, Root, Right).
• Postorder: (Left, Right, Root).`,
        en: `Tree Properties:
• Tree: Connected graph with NO simple circuits.
• Golden Rule: A tree with n vertices has EXACTLY (n - 1) edges.

Rooted Trees:
• Root: Top node. Children, Siblings.
• Leaves: Nodes with NO children.
• Internal Vertices: Nodes with at least 1 child.

Full m-ary Trees:
• Every internal vertex has exactly m children.
• Given i internal vertices: Total vertices = mi + 1. Leaves = (m - 1)i + 1.

Traversal:
• Preorder: Root, Left, Right.
• Inorder: Left, Root, Right.
• Postorder: Left, Right, Root.`
      },
      summary: {
        ar: 'متصلة وبدون دوائر. الحواف = n-1. الأوراق = لا أبناء. m-ary التامة: العقد=mi+1 والأوراق=(m-1)i+1. Preorder يبدأ بالجذر.',
        en: 'Connected, no circuits. Edges = n-1. Leaves = no children. Full m-ary: Vertices=mi+1, Leaves=(m-1)i+1.'
      }
    },
    visuals: [
      {
        id: 'tree-structure',
        title: { ar: 'مكونات الشجرة (Tree Structure)', en: 'Tree Structure' },
        desc: { 
          ar: 'الجذر (أخضر)، العقد الداخلية لها أبناء (أصفر)، والأوراق ليس لها أبناء (أحمر).', 
          en: 'Root (Green), Internal vertices with children (Yellow), Leaves with no children (Red).' 
        }
      }
    ],
    questions: [
      {
        type: 'mcq',
        text: { ar: 'إذا كان لدينا شجرة تحتوي على 15 رأساً، فكم عدد الحواف؟', en: 'A tree has 15 vertices, how many edges does it have?' },
        options: [{ id: 1, text: '15' }, { id: 2, text: '14' }, { id: 3, text: '30' }, { id: 4, text: '16' }],
        correctId: 2,
        explanation: { ar: 'عدد الحواف دائماً يساوي الرؤوس ناقص 1. (15 - 1 = 14).', en: 'Edges = n - 1. So 15 - 1 = 14.' }
      },
      {
        type: 'mcq',
        text: { ar: 'في شجرة ثلاثية تامة (Full 3-ary tree) تحتوي على 4 عقد داخلية (internal vertices)، كم عدد الأوراق (leaves)؟', en: 'In a full 3-ary tree with 4 internal vertices, how many leaves are there?' },
        options: [{ id: 1, text: '9' }, { id: 2, text: '13' }, { id: 3, text: '8' }, { id: 4, text: '12' }],
        correctId: 1,
        explanation: { ar: 'القانون: Leaves = (m-1)i + 1. إذن (3-1)×4 + 1 = (2×4)+1 = 9.', en: 'Formula: (m-1)i + 1. (3-1)*4 + 1 = 9.' }
      },
      {
        type: 'tf',
        text: { ar: 'الأوراق (Leaves) في الشجرة هي العقد التي تملك ابناً واحداً على الأقل.', en: 'Leaves in a tree are vertices that have at least one child.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 2,
        explanation: { ar: 'الأوراق هي العقد الطرفية التي "ليس لها أبناء إطلاقاً".', en: 'Leaves are terminal nodes with NO children at all.' }
      },
      {
        type: 'mcq',
        text: { ar: 'الشجرة هي رسم بياني يتصف بأنه:', en: 'A tree is essentially a graph that is:' },
        options: [{ id: 1, text: 'Connected and circuit-free' }, { id: 2, text: 'Disconnected with cycles' }, { id: 3, text: 'Contains Euler circuits' }, { id: 4, text: 'Bipartite with loops' }],
        correctId: 1,
        explanation: { ar: 'متصلة ولا توجد بها دورات.', en: 'Connected and Circuit-free.' }
      },
      {
        type: 'mcq',
        text: { ar: 'في نظام التجوال (Postorder)، الترتيب يكون:', en: 'In Postorder tree traversal, the order is:' },
        options: [{ id: 1, text: 'Root, Left, Right' }, { id: 2, text: 'Left, Root, Right' }, { id: 3, text: 'Left, Right, Root' }, { id: 4, text: 'Right, Left, Root' }],
        correctId: 3,
        explanation: { ar: 'Post-order يزور الجذر (Root) في النهاية.', en: 'Post-order visits the Root last.' }
      },
      {
        type: 'tf',
        text: { ar: 'بإضافة حافة (Edge) واحدة إضافية لأي شجرة، سيتشكل مسار مغلق (Circuit) حتماً.', en: 'Adding one more edge to any tree will definitely create a circuit.' },
        options: [{ id: 1, text: 'True' }, { id: 2, text: 'False' }],
        correctId: 1,
        explanation: { ar: 'الشجرة هي الرسم الأقصى دون دوائر. أي توصيل إضافي يغلق دائرة.', en: 'A tree is a maximal acyclic graph. Any extra edge creates a cycle.' }
      }
    ]
  }
];

// --- Sub-Components ---
const SvgGraphics = ({ type }) => {
  switch (type) {
    case 'digraph':
      return (
        <svg viewBox="0 0 200 120" className="w-full h-full max-h-48 drop-shadow-sm">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-indigo-600 dark:fill-indigo-400" />
            </marker>
          </defs>
          <path d="M 65 60 L 125 60" strokeWidth="3" className="stroke-indigo-600 dark:stroke-indigo-400 fill-none" markerEnd="url(#arrow)" />
          <path d="M 40 45 C 30 10, 70 10, 60 45" strokeWidth="3" className="stroke-indigo-600 dark:stroke-indigo-400 fill-none" markerEnd="url(#arrow)" />
          <circle cx="50" cy="60" r="16" className="fill-white dark:fill-slate-800 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <circle cx="140" cy="60" r="16" className="fill-white dark:fill-slate-800 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <text x="50" y="65" className="fill-slate-800 dark:fill-slate-100 font-bold font-mono text-sm" textAnchor="middle">a</text>
          <text x="140" y="65" className="fill-slate-800 dark:fill-slate-100 font-bold font-mono text-sm" textAnchor="middle">b</text>
        </svg>
      );
    case 'simple-graph':
      return (
        <svg viewBox="0 0 200 120" className="w-full h-full max-h-48 drop-shadow-sm">
          <line x1="50" y1="30" x2="150" y2="30" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <line x1="150" y1="30" x2="100" y2="90" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <line x1="100" y1="90" x2="50" y2="30" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <circle cx="50" cy="30" r="12" className="fill-white dark:fill-slate-800 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <circle cx="150" cy="30" r="12" className="fill-white dark:fill-slate-800 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <circle cx="100" cy="90" r="12" className="fill-white dark:fill-slate-800 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
        </svg>
      );
    case 'complete-graph':
      return (
        <svg viewBox="0 0 200 140" className="w-full h-full max-h-48 drop-shadow-sm">
          <line x1="60" y1="30" x2="140" y2="30" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <line x1="140" y1="30" x2="140" y2="110" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <line x1="140" y1="110" x2="60" y2="110" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <line x1="60" y1="110" x2="60" y2="30" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <line x1="60" y1="30" x2="140" y2="110" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <line x1="140" y1="30" x2="60" y2="110" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <circle cx="60" cy="30" r="10" className="fill-white dark:fill-slate-800 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <circle cx="140" cy="30" r="10" className="fill-white dark:fill-slate-800 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <circle cx="140" cy="110" r="10" className="fill-white dark:fill-slate-800 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
          <circle cx="60" cy="110" r="10" className="fill-white dark:fill-slate-800 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3" />
        </svg>
      );
    case 'bipartite-graph':
      return (
        <svg viewBox="0 0 200 140" className="w-full h-full max-h-48 drop-shadow-sm">
          <line x1="50" y1="30" x2="150" y2="30" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2" />
          <line x1="50" y1="30" x2="150" y2="70" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2" />
          <line x1="50" y1="110" x2="150" y2="70" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2" />
          <line x1="50" y1="110" x2="150" y2="110" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2" />
          <circle cx="50" cy="30" r="12" className="fill-teal-100 dark:fill-teal-900 stroke-teal-500" strokeWidth="3" />
          <circle cx="50" cy="110" r="12" className="fill-teal-100 dark:fill-teal-900 stroke-teal-500" strokeWidth="3" />
          <circle cx="150" cy="30" r="12" className="fill-rose-100 dark:fill-rose-900 stroke-rose-500" strokeWidth="3" />
          <circle cx="150" cy="70" r="12" className="fill-rose-100 dark:fill-rose-900 stroke-rose-500" strokeWidth="3" />
          <circle cx="150" cy="110" r="12" className="fill-rose-100 dark:fill-rose-900 stroke-rose-500" strokeWidth="3" />
        </svg>
      );
    case 'tree-structure':
      return (
        <svg viewBox="0 0 200 140" className="w-full h-full max-h-48 drop-shadow-sm">
          <line x1="100" y1="20" x2="50" y2="70" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2" />
          <line x1="100" y1="20" x2="150" y2="70" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2" />
          <line x1="50" y1="70" x2="30" y2="120" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2" />
          <line x1="50" y1="70" x2="70" y2="120" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2" />
          <line x1="150" y1="70" x2="150" y2="120" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2" />
          <circle cx="100" cy="20" r="14" className="fill-emerald-100 dark:fill-emerald-900 stroke-emerald-500" strokeWidth="3" />
          <circle cx="50" cy="70" r="12" className="fill-amber-100 dark:fill-amber-900 stroke-amber-500" strokeWidth="3" />
          <circle cx="150" cy="70" r="12" className="fill-amber-100 dark:fill-amber-900 stroke-amber-500" strokeWidth="3" />
          <circle cx="30" cy="120" r="10" className="fill-rose-100 dark:fill-rose-900 stroke-rose-500" strokeWidth="3" />
          <circle cx="70" cy="120" r="10" className="fill-rose-100 dark:fill-rose-900 stroke-rose-500" strokeWidth="3" />
          <circle cx="150" cy="120" r="10" className="fill-rose-100 dark:fill-rose-900 stroke-rose-500" strokeWidth="3" />
        </svg>
      );
    default:
      return null;
  }
};

const VisualCard = ({ visual, lang }) => (
  <div className="bg-slate-50 dark:bg-slate-700/30 rounded-xl p-4 border border-slate-200 dark:border-slate-600 flex flex-col items-center text-center hover:shadow-md transition-shadow">
    <div className="w-full h-32 flex items-center justify-center mb-4"><SvgGraphics type={visual.id} /></div>
    <h5 className="font-bold text-slate-800 dark:text-slate-100 mb-2">
      <ImageIcon className="inline-block w-4 h-4 mr-1 text-indigo-500" /> {visual.title[lang]}
    </h5>
    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{visual.desc[lang]}</p>
  </div>
);

const QuestionCard = ({ question, lang, examMode = false, onAnswer, userSelectedId }) => {
  const [localSelected, setLocalSelected] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  
  // Memoize shuffled options to keep them consistent
  const shuffledOptions = useMemo(() => shuffleArray(question.options), [question.options]);

  const handleSelect = (id) => {
    if (examMode) {
      if (userSelectedId) return; // Prevent changing answer in exam mode after submit
      onAnswer(id);
    } else {
      setLocalSelected(id);
      setShowExplanation(true);
    }
  };

  const currentSelection = examMode ? userSelectedId : localSelected;
  const isAnswerRevealed = examMode ? (userSelectedId !== undefined) : showExplanation;

  return (
    <div className={`mt-6 bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border transition-all ${examMode ? 'border-indigo-100 dark:border-indigo-900/50' : 'border-slate-200 dark:border-slate-700'}`}>
      <div className="flex items-start gap-3 mb-4">
        <Lightbulb className="w-6 h-6 text-amber-500 shrink-0 mt-1" />
        <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{question.text[lang]}</h4>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        {shuffledOptions.map((opt) => {
          const isSelected = currentSelection === opt.id;
          const isCorrect = opt.id === question.correctId;
          
          let btnClass = "p-3 text-start rounded-lg border-2 transition-all duration-200 flex items-center justify-between ";
          
          if (!isAnswerRevealed) {
            btnClass += isSelected 
              ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-200" 
              : "border-slate-200 dark:border-slate-600 hover:border-indigo-400 dark:hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200";
          } else {
            if (isCorrect) {
              btnClass += "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200";
            } else if (isSelected && !isCorrect) {
              btnClass += "border-rose-500 bg-rose-50 dark:bg-rose-900/30 text-rose-800 dark:text-rose-200";
            } else {
              btnClass += "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 opacity-60 text-slate-500 dark:text-slate-400";
            }
          }

          return (
            <button
              key={opt.id}
              onClick={() => handleSelect(opt.id)}
              disabled={isAnswerRevealed}
              className={btnClass}
              dir="ltr"
            >
              <span className="font-medium font-mono" dir="ltr">{opt.text}</span>
              {isAnswerRevealed && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
              {isAnswerRevealed && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />}
            </button>
          );
        })}
      </div>

      {isAnswerRevealed && question.explanation && (
        <div className={`p-4 rounded-lg mt-4 ${currentSelection === question.correctId ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800' : 'bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600'}`}>
          <p className="text-sm font-bold mb-1 text-slate-800 dark:text-slate-200">
            {lang === 'ar' ? 'التوضيح / التبرير:' : 'Explanation:'}
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
            {question.explanation[lang]}
          </p>
        </div>
      )}
    </div>
  );
};

const AITutor = ({ chapterTitle, lang }) => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAsk = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    setResponse('');
    
    if (!isApiEnabled) {
      setResponse(lang === 'ar' 
        ? "عذراً، خاصية الذكاء الاصطناعي معطلة لعدم وجود مفتاح API.\nAI generation is disabled because API key is missing." 
        : "AI generation is disabled because API key is missing.");
      setIsLoading(false);
      return;
    }

    const prompt = `The student is studying ${chapterTitle.en} in a Discrete Mathematics course. They ask: "${query}". Provide a concise, clear, and helpful explanation. Answer in ${lang === 'ar' ? 'Arabic' : 'English'}.`;
    const aiResponse = await callGeminiAPI(prompt);
    setResponse(aiResponse || (lang === 'ar' ? 'حدث خطأ بالاتصال بالذكاء الاصطناعي.' : 'Connection error occurred.'));
    setIsLoading(false);
  };

  return (
    <div className="mt-6 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl p-6 border border-indigo-100 dark:border-indigo-800/50 shadow-sm">
      <div className="flex items-center gap-2 mb-4 text-indigo-700 dark:text-indigo-300">
        <Sparkles className="w-5 h-5" />
        <h4 className="font-bold text-lg">{lang === 'ar' ? 'المدرس الذكي' : 'AI Tutor'}</h4>
      </div>
      <p className="text-sm text-indigo-900/70 dark:text-indigo-200/70 mb-4">
        {lang === 'ar' ? `أسئلة حول ${chapterTitle.ar}؟` : `Questions about ${chapterTitle.en}?`}
      </p>
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
          placeholder={lang === 'ar' ? 'اكتب سؤالك هنا...' : 'Type your question here...'}
          className="flex-1 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-slate-600 rounded-xl px-4 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          onClick={handleAsk}
          disabled={isLoading || !query.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2 transition-colors flex items-center justify-center disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 rtl:-scale-x-100" />}
        </button>
      </div>
      {response && (
        <div className="mt-4 p-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl border border-indigo-100 dark:border-slate-700">
          <div className="flex items-start gap-3">
            <MessageSquare className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">{response}</p>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Mock Exam Component ---
const MockExam = ({ courseData, lang, onExit }) => {
  const [examQuestions, setExamQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const generateExam = () => {
    // 30 questions: 30% Group A (9 qs), 70% Group B (21 qs)
    let groupA = [];
    let groupB = [];
    courseData.forEach(ch => {
      if (ch.group === 'A') groupA.push(...ch.questions);
      if (ch.group === 'B') groupB.push(...ch.questions);
    });

    groupA = shuffleArray(groupA);
    groupB = shuffleArray(groupB);

    const selectedA = groupA.slice(0, 9);
    const selectedB = groupB.slice(0, 21);
    
    // Combine and shuffle order
    setExamQuestions(shuffleArray([...selectedA, ...selectedB]));
    setUserAnswers({});
    setIsSubmitted(false);
    setScore(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    generateExam();
  }, []); // Run once on mount

  const handleAnswer = (qIndex, answerId) => {
    setUserAnswers(prev => ({ ...prev, [qIndex]: answerId }));
  };

  const handleSubmit = () => {
    let newScore = 0;
    examQuestions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctId) newScore++;
    });
    setScore(newScore);
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const answeredCount = Object.keys(userAnswers).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-in fade-in duration-500">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <GraduationCap className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          {lang === 'ar' ? 'اختبار الفاينل التجريبي' : 'Final Mock Exam'}
        </h2>
        <button onClick={onExit} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">
          {lang === 'ar' ? 'العودة للملخص' : 'Back to Review'}
        </button>
      </div>

      {isSubmitted && (
        <div className="mb-8 p-6 bg-indigo-600 text-white rounded-2xl shadow-lg text-center">
          <h3 className="text-3xl font-bold mb-2">
            {lang === 'ar' ? 'النتيجة النهائية' : 'Final Score'}
          </h3>
          <p className="text-5xl font-black">{score} / {examQuestions.length}</p>
          <p className="mt-4 opacity-90">
            {score >= 25 ? (lang === 'ar' ? 'ممتاز جداً! أنت جاهز تماماً للفاينل 🌟' : 'Excellent! You are fully prepared 🌟') : 
             score >= 18 ? (lang === 'ar' ? 'جيد جداً، قم بمراجعة الأخطاء لتضمن العلامة الكاملة 👍' : 'Very good, review your mistakes 👍') : 
             (lang === 'ar' ? 'تحتاج لمزيد من المراجعة للـ Concepts. لا تيأس! 💪' : 'Needs more review. Keep going! 💪')}
          </p>
          <button onClick={generateExam} className="mt-6 bg-white text-indigo-700 px-6 py-2 rounded-full font-bold hover:bg-indigo-50 transition-colors inline-flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            {lang === 'ar' ? 'إعادة الاختبار' : 'Retake Exam'}
          </button>
        </div>
      )}

      <div className="space-y-8">
        {examQuestions.map((q, idx) => (
          <div key={idx} className="relative">
            <div className="absolute -top-3 left-4 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 px-3 py-1 rounded-full text-xs font-bold z-10 border border-indigo-200 dark:border-indigo-700">
              Q {idx + 1}
            </div>
            <QuestionCard 
              question={q} 
              lang={lang} 
              examMode={true} 
              userSelectedId={userAnswers[idx]} 
              onAnswer={(id) => handleAnswer(idx, id)} 
            />
          </div>
        ))}
      </div>

      {!isSubmitted && (
        <div className="mt-10 p-6 bg-slate-100 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 text-center sticky bottom-4 z-20 backdrop-blur-md shadow-xl">
          <p className="mb-4 text-slate-600 dark:text-slate-300 font-medium">
            {lang === 'ar' ? `تم الإجابة على ${answeredCount} من ${examQuestions.length}` : `Answered ${answeredCount} of ${examQuestions.length}`}
          </p>
          <button 
            onClick={handleSubmit}
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white text-lg font-bold px-12 py-3 rounded-full transition-all shadow-md hover:shadow-lg disabled:opacity-50"
            disabled={answeredCount === 0}
          >
            {lang === 'ar' ? 'إنهاء الاختبار وإظهار النتيجة' : 'Submit Exam & Show Results'}
          </button>
        </div>
      )}
    </div>
  );
};

// --- Main App Component ---
export default function App() {
  const [lang, setLang] = useState('ar');
  const [isSummary, setIsSummary] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeView, setActiveView] = useState('chapters'); // 'chapters' | 'exam'
  const [courseData, setCourseData] = useState(initialCourseData);
  const [generatingIds, setGeneratingIds] = useState({});

  const t = {
    appTitle: { ar: 'مراجعة الميد والفاينل | MATH 150', en: 'MATH 150 | Mid & Final Review' },
    appSubtitle: { ar: 'الرياضيات المتقطعة - منصة المراجعة الذكية', en: 'Discrete Mathematics - Smart Review Hub' },
    toggleLang: { ar: 'English', en: 'العربية' },
    toggleSummary: { ar: 'وضع الملخص', en: 'Summary Mode' },
    toggleFull: { ar: 'الشرح الكامل', en: 'Full Content Mode' },
    generateQText: { ar: 'توليد سؤال بالذكاء الاصطناعي', en: 'AI Generate Question' },
    mockExamBtn: { ar: 'مولد اختبار الفاينل', en: 'Generate Final Mock Exam' }
  };

  const handleGenerateQuestion = async (chapterId, chapterTitle) => {
    if (!isApiEnabled) {
      alert(lang === 'ar' ? 'خاصية الذكاء الاصطناعي معطلة لعدم وجود مفتاح API.\nAI generation is disabled because API key is missing.' : 'AI generation is disabled because API key is missing.');
      return;
    }

    setGeneratingIds(prev => ({ ...prev, [chapterId]: true }));
    const prompt = `Generate exactly ONE multiple-choice question about "${chapterTitle.en}" suitable for a university-level Discrete Mathematics exam. 
    Ensure the question tests concepts from the chapter accurately. 
    Format the response as a JSON object matching this schema exactly:
    {
      "type": "mcq",
      "text": { "ar": "Question text in Arabic", "en": "Question text in English" },
      "options": [
        { "id": 1, "text": "Option 1" }, { "id": 2, "text": "Option 2" }, { "id": 3, "text": "Option 3" }, { "id": 4, "text": "Option 4" }
      ],
      "correctId": 1, 
      "explanation": { "ar": "Explanation in Arabic", "en": "Explanation in English" }
    }`;

    const jsonString = await callGeminiAPI(prompt, true);
    
    if (jsonString) {
      try {
        const cleanedString = jsonString.replace(/```json/gi, '').replace(/```/g, '').trim();
        const newQuestion = JSON.parse(cleanedString);
        if (newQuestion.options && newQuestion.options.length >= 4 && newQuestion.correctId) {
           setCourseData(prev => prev.map(ch => ch.id === chapterId ? { ...ch, questions: [...ch.questions, newQuestion] } : ch));
        }
      } catch (err) { console.error("Parse failed", err); }
    }
    setGeneratingIds(prev => ({ ...prev, [chapterId]: false }));
  };

  return (
    <div className={isDarkMode ? 'dark' : ''} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 font-sans text-slate-800 dark:text-slate-100">
        
        {/* Header */}
        <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400 cursor-pointer" onClick={() => setActiveView('chapters')}>
              <BookOpen className="w-8 h-8" />
              <div>
                <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">{t.appTitle[lang]}</h1>
                <p className="text-xs font-medium opacity-80">{t.appSubtitle[lang]}</p>
              </div>
            </div>
            
            <div className="flex items-center flex-wrap justify-center gap-2 sm:gap-3">
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="flex items-center justify-center p-2 rounded-full font-medium text-sm bg-slate-200 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-300 dark:hover:bg-slate-600 transition-all"
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {activeView === 'chapters' && (
                <button
                  onClick={() => setIsSummary(!isSummary)}
                  className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full font-medium transition-all text-xs sm:text-sm
                    ${isSummary ? 'bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700' 
                               : 'bg-indigo-100 text-indigo-800 border border-indigo-300 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-700'}`}
                >
                  {isSummary ? <LayoutList className="w-4 h-4" /> : <AlignLeft className="w-4 h-4" />}
                  <span className="hidden sm:inline">{isSummary ? t.toggleFull[lang] : t.toggleSummary[lang]}</span>
                </button>
              )}

              <button
                onClick={() => setActiveView('exam')}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full font-bold text-xs sm:text-sm transition-all shadow-sm
                  ${activeView === 'exam' ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'}`}
              >
                <PlayCircle className="w-4 h-4" />
                <span className="hidden sm:inline">{t.mockExamBtn[lang]}</span>
              </button>

              <button
                onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                className="flex items-center gap-2 px-3 py-2 rounded-full font-medium text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600 transition-all"
              >
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline">{t.toggleLang[lang]}</span>
              </button>
            </div>
          </div>
        </header>

        {activeView === 'exam' ? (
          <MockExam courseData={courseData} lang={lang} onExit={() => setActiveView('chapters')} />
        ) : (
          <main className="max-w-4xl mx-auto px-4 py-8 animate-in fade-in duration-500">
            <div className="mb-8 p-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl shadow-lg text-white flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-amber-300" />
                  {lang === 'ar' ? 'دليلك الشامل للفاينل 🚀' : 'Your Ultimate Final Guide 🚀'}
                </h2>
                <p className="opacity-90">
                  {lang === 'ar' 
                    ? 'يحتوي كل فصل على ملخصات دقيقة وأسئلة من التجميعات السابقة. يمكنك أيضاً استخدام المدرس الذكي أو توليد اختبار تجريبي للتدرب بشكل مكثف.' 
                    : 'Each chapter contains precise summaries and past exam questions. Use the AI Tutor or generate a Mock Exam for intensive practice.'}
                </p>
              </div>
              <button 
                onClick={() => setActiveView('exam')}
                className="shrink-0 bg-white text-indigo-600 px-6 py-3 rounded-full font-bold shadow-md hover:bg-indigo-50 transition-colors flex items-center gap-2"
              >
                <GraduationCap className="w-5 h-5" />
                {t.mockExamBtn[lang]}
              </button>
            </div>

            <div className="space-y-12">
              {courseData.map((chapter) => (
                <section key={chapter.id} className="scroll-mt-24">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold text-sm">
                      {chapter.id}
                    </span>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{chapter.title[lang]}</h3>
                  </div>

                  <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className={`prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line ${isSummary ? 'text-lg font-medium' : 'text-base'}`}>
                      {isSummary ? chapter.content.summary[lang] : chapter.content.full[lang]}
                    </div>
                  </div>

                  {chapter.visuals && chapter.visuals.length > 0 && !isSummary && (
                    <div className="mt-6">
                      <h4 className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mb-4 px-2">
                        {lang === 'ar' ? 'الرسوم التوضيحية:' : 'Visualizations:'}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {chapter.visuals.map((vis) => <VisualCard key={vis.id} visual={vis} lang={lang} />)}
                      </div>
                    </div>
                  )}

                  <AITutor chapterTitle={chapter.title} lang={lang} />

                  <div className="mt-8 space-y-2">
                    <div className="flex items-center justify-between mb-4 px-2">
                      <h4 className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                        {lang === 'ar' ? `بنك الأسئلة (${chapter.questions.length}):` : `Question Bank (${chapter.questions.length}):`}
                      </h4>
                      <button 
                        onClick={() => handleGenerateQuestion(chapter.id, chapter.title)}
                        disabled={generatingIds[chapter.id]}
                        title={!isApiEnabled ? (lang === 'ar' ? 'غير متاح لعدم وجود مفتاح API' : 'Disabled: Missing API Key') : ''}
                        className={`flex items-center gap-2 text-sm px-4 py-2 rounded-full font-bold shadow-md transition-all 
                          ${isApiEnabled ? 'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white' : 'bg-slate-300 dark:bg-slate-700 text-slate-500 cursor-not-allowed'}`}
                      >
                        {generatingIds[chapter.id] ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        <span className="hidden sm:inline">{t.generateQText[lang]}</span>
                      </button>
                    </div>
                    {chapter.questions.map((q, idx) => <QuestionCard key={idx} question={q} lang={lang} />)}
                  </div>
                </section>
              ))}
            </div>

            <footer className="mt-16 py-8 border-t border-slate-200 dark:border-slate-700 text-center text-slate-500 dark:text-slate-400 text-sm">
              <p>MATH 150 - Discrete Mathematics Comprehensive Review</p>
              <p className="mt-1 opacity-75">Built based on actual course slides and past exam collections.</p>
            </footer>
          </main>
        )}
      </div>
    </div>
  );
}