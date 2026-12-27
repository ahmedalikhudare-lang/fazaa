import{SERVER}from'./config.js';
export const api=await(await import(SERVER.url?'./api-server.js':'./api-preview.js')).default();
export const isAdmin=()=>api.me()?.role==='admin';
export const WHY={wrong:'رقم الجوال أو الرمز غلط. تأكد منهم وجرب مرة ثانية.',taken:'هذا الرقم له حساب. ادخل من «تسجيل دخول».',busy:'محاولات كثيرة. انتظر شوي وجرب.',
 server:'ما وصلنا للسيرفر. تأكد من النت وجرب مرة ثانية.',phone:'اكتب رقم جوال سعودي يبدأ بـ 05.',password:'الرمز لازم يكون 6 خانات أو أكثر.',name:'اكتب اسمك من حرفين إلى 30 حرف.',rudename:'هذا الاسم ما ينفع. اكتب اسمك الحقيقي.',missing:'ما فيه حساب بهذا الرقم.',auth:'سجل دخولك أول.'};
