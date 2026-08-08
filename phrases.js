/* ============================================================
   Mes 100 phrases — the deck.
   This ONE file feeds both the web app and the audio generator.

   Each phrase:
     id   stable filename key -> audio/<id>.mp3 and audio/<id>-slow.mp3
          NEVER change an id after audio is generated; add new ids instead.
     fr   what's shown on the card
     say  (optional) what the voice should speak, if different from `fr`
          — used to drop "…", guillemets, and to pick the feminine form
     en   the English prompt
     cat  classe | social | moi | questions
     note (optional) a short learner tip
   ============================================================ */

const CATS = {
  classe:    "In class",
  social:    "With friends",
  moi:       "Say what you mean",
  questions: "Ask anything"
};

const PHRASES = [
  /* ---------------- In class ---------------- */
  {id:"cl01", fr:"Je ne comprends pas.", en:"I don't understand.", cat:"classe"},
  {id:"cl02", fr:"Répétez, s'il vous plaît.", en:"Please repeat that.", cat:"classe"},
  {id:"cl03", fr:"Plus lentement, s'il vous plaît.", en:"Slower, please.", cat:"classe"},
  {id:"cl04", fr:"Comment dit-on « homework » ?", say:"Comment dit-on homework ?", en:"How do you say \"homework\"?", cat:"classe", note:"Swap in any English word you need."},
  {id:"cl05", fr:"Qu'est-ce que ça veut dire ?", en:"What does that mean?", cat:"classe"},
  {id:"cl06", fr:"Je ne sais pas.", en:"I don't know.", cat:"classe"},
  {id:"cl07", fr:"J'ai une question.", en:"I have a question.", cat:"classe"},
  {id:"cl08", fr:"Je peux aller aux toilettes ?", en:"Can I go to the bathroom?", cat:"classe"},
  {id:"cl09", fr:"C'est quelle page ?", en:"What page is it?", cat:"classe"},
  {id:"cl10", fr:"J'ai fini.", en:"I'm finished.", cat:"classe"},
  {id:"cl11", fr:"Je n'ai pas fini.", en:"I'm not finished.", cat:"classe"},
  {id:"cl12", fr:"Comment ça s'écrit ?", en:"How is that spelled?", cat:"classe"},
  {id:"cl13", fr:"Vous pouvez m'aider ?", en:"Can you help me? (to the teacher)", cat:"classe"},
  {id:"cl14", fr:"J'ai oublié mon livre.", en:"I forgot my book.", cat:"classe"},
  {id:"cl15", fr:"Je suis désolé(e).", say:"Je suis désolée.", en:"I'm sorry.", cat:"classe", note:"Girls write « désolée » — it sounds the same."},
  {id:"cl16", fr:"Excusez-moi.", en:"Excuse me.", cat:"classe"},
  {id:"cl17", fr:"C'est pour demain ?", en:"Is it due tomorrow?", cat:"classe"},
  {id:"cl18", fr:"Je ne trouve pas mon stylo.", en:"I can't find my pen.", cat:"classe"},
  {id:"cl19", fr:"Est-ce que c'est correct ?", en:"Is this right?", cat:"classe"},
  {id:"cl20", fr:"J'ai besoin d'aide.", en:"I need help.", cat:"classe"},
  {id:"cl21", fr:"Je peux emprunter un crayon ?", en:"Can I borrow a pencil?", cat:"classe"},
  {id:"cl22", fr:"C'est difficile.", en:"It's hard.", cat:"classe"},
  {id:"cl23", fr:"C'est facile.", en:"It's easy.", cat:"classe"},
  {id:"cl24", fr:"Je suis en retard.", en:"I'm late.", cat:"classe"},
  {id:"cl25", fr:"Présent(e) !", say:"Présente !", en:"Here! (at roll call)", cat:"classe", note:"Girls say « présente »."},

  /* ---------------- With friends ---------------- */
  {id:"so01", fr:"Salut ! Ça va ?", en:"Hi! How's it going?", cat:"social"},
  {id:"so02", fr:"Ça va bien, merci.", en:"I'm good, thanks.", cat:"social"},
  {id:"so03", fr:"Et toi ?", en:"And you?", cat:"social"},
  {id:"so04", fr:"Je m'appelle…", say:"Je m'appelle", en:"My name is…", cat:"social"},
  {id:"so05", fr:"Comment tu t'appelles ?", en:"What's your name?", cat:"social"},
  {id:"so06", fr:"Enchanté(e) !", say:"Enchantée !", en:"Nice to meet you!", cat:"social"},
  {id:"so07", fr:"Quoi de neuf ?", en:"What's new?", cat:"social"},
  {id:"so08", fr:"Pas grand-chose.", en:"Not much.", cat:"social"},
  {id:"so09", fr:"À demain !", en:"See you tomorrow!", cat:"social"},
  {id:"so10", fr:"À tout à l'heure !", en:"See you in a bit!", cat:"social"},
  {id:"so11", fr:"Bonne journée !", en:"Have a good day!", cat:"social"},
  {id:"so12", fr:"Bon week-end !", en:"Have a good weekend!", cat:"social"},
  {id:"so13", fr:"Merci beaucoup !", en:"Thank you so much!", cat:"social"},
  {id:"so14", fr:"De rien.", en:"You're welcome.", cat:"social"},
  {id:"so15", fr:"Pas de problème.", en:"No problem.", cat:"social"},
  {id:"so16", fr:"Bien sûr !", en:"Of course!", cat:"social"},
  {id:"so17", fr:"Peut-être.", en:"Maybe.", cat:"social"},
  {id:"so18", fr:"Je suis d'accord.", en:"I agree.", cat:"social"},
  {id:"so19", fr:"Je ne suis pas d'accord.", en:"I don't agree.", cat:"social"},
  {id:"so20", fr:"C'est vrai ?", en:"Really? Is that true?", cat:"social"},
  {id:"so21", fr:"C'est génial !", en:"That's awesome!", cat:"social"},
  {id:"so22", fr:"C'est nul.", en:"That stinks.", cat:"social"},
  {id:"so23", fr:"J'adore !", en:"I love it!", cat:"social"},
  {id:"so24", fr:"Bonne chance !", en:"Good luck!", cat:"social"},
  {id:"so25", fr:"Tu viens ?", en:"Are you coming?", cat:"social"},

  /* ---------------- Say what you mean ---------------- */
  {id:"mo01", fr:"J'ai faim.", en:"I'm hungry.", cat:"moi", note:"In French you *have* hunger."},
  {id:"mo02", fr:"J'ai soif.", en:"I'm thirsty.", cat:"moi"},
  {id:"mo03", fr:"Je suis fatigué(e).", say:"Je suis fatiguée.", en:"I'm tired.", cat:"moi"},
  {id:"mo04", fr:"Je suis content(e).", say:"Je suis contente.", en:"I'm happy.", cat:"moi", note:"Girls: « contente » — you hear the T."},
  {id:"mo05", fr:"J'aime bien…", say:"J'aime bien", en:"I like…", cat:"moi", note:"Starter — add anything after it."},
  {id:"mo06", fr:"Je n'aime pas…", say:"Je n'aime pas", en:"I don't like…", cat:"moi"},
  {id:"mo07", fr:"Je préfère…", say:"Je préfère", en:"I prefer…", cat:"moi"},
  {id:"mo08", fr:"Je voudrais…", say:"Je voudrais", en:"I would like… (polite)", cat:"moi"},
  {id:"mo09", fr:"Je veux…", say:"Je veux", en:"I want…", cat:"moi"},
  {id:"mo10", fr:"Je ne veux pas.", en:"I don't want to.", cat:"moi"},
  {id:"mo11", fr:"Je peux…", say:"Je peux", en:"I can…", cat:"moi"},
  {id:"mo12", fr:"Je ne peux pas.", en:"I can't.", cat:"moi"},
  {id:"mo13", fr:"Je dois partir.", en:"I have to go.", cat:"moi"},
  {id:"mo14", fr:"Je vais…", say:"Je vais", en:"I'm going (to)…", cat:"moi"},
  {id:"mo15", fr:"Il y a…", say:"Il y a", en:"There is / there are…", cat:"moi", note:"Everywhere in French. Sounds like « eel-ee-ah »."},
  {id:"mo16", fr:"Il n'y a pas de…", say:"Il n'y a pas de", en:"There isn't any…", cat:"moi"},
  {id:"mo17", fr:"J'ai besoin de…", say:"J'ai besoin de", en:"I need…", cat:"moi"},
  {id:"mo18", fr:"Je pense que…", say:"Je pense que", en:"I think that…", cat:"moi"},
  {id:"mo19", fr:"Je crois que oui.", en:"I think so.", cat:"moi"},
  {id:"mo20", fr:"Je crois que non.", en:"I don't think so.", cat:"moi"},
  {id:"mo21", fr:"Moi aussi.", en:"Me too.", cat:"moi"},
  {id:"mo22", fr:"Moi non plus.", en:"Me neither.", cat:"moi"},
  {id:"mo23", fr:"C'est mon préféré.", en:"It's my favorite.", cat:"moi"},
  {id:"mo24", fr:"Ça m'est égal.", en:"I don't mind either way.", cat:"moi"},
  {id:"mo25", fr:"On y va !", en:"Let's go!", cat:"moi"},

  /* ---------------- Ask anything ---------------- */
  {id:"qu01", fr:"Qu'est-ce que c'est ?", en:"What is that?", cat:"questions"},
  {id:"qu02", fr:"C'est quoi, ça ?", en:"What's that? (casual)", cat:"questions"},
  {id:"qu03", fr:"Où est… ?", say:"Où est", en:"Where is…?", cat:"questions"},
  {id:"qu04", fr:"Où sont les toilettes ?", en:"Where is the bathroom?", cat:"questions"},
  {id:"qu05", fr:"Qui est-ce ?", en:"Who is that?", cat:"questions"},
  {id:"qu06", fr:"Quelle heure est-il ?", en:"What time is it?", cat:"questions"},
  {id:"qu07", fr:"Quand est-ce qu'on mange ?", en:"When do we eat?", cat:"questions"},
  {id:"qu08", fr:"Pourquoi ?", en:"Why?", cat:"questions"},
  {id:"qu09", fr:"Parce que…", say:"Parce que", en:"Because…", cat:"questions"},
  {id:"qu10", fr:"Comment ?", en:"What? / Come again?", cat:"questions", note:"The polite way to say you didn't hear."},
  {id:"qu11", fr:"Combien ça coûte ?", en:"How much does it cost?", cat:"questions"},
  {id:"qu12", fr:"Est-ce que je peux… ?", say:"Est-ce que je peux", en:"Can I…?", cat:"questions", note:"« Est-ce que » turns anything into a question."},
  {id:"qu13", fr:"Est-ce que tu as… ?", say:"Est-ce que tu as", en:"Do you have…?", cat:"questions"},
  {id:"qu14", fr:"Tu as quel âge ?", en:"How old are you?", cat:"questions"},
  {id:"qu15", fr:"J'ai douze ans.", en:"I'm twelve.", cat:"questions", note:"Age uses avoir — you *have* 12 years."},
  {id:"qu16", fr:"Tu habites où ?", en:"Where do you live?", cat:"questions"},
  {id:"qu17", fr:"Tu aimes… ?", say:"Tu aimes", en:"Do you like…?", cat:"questions"},
  {id:"qu18", fr:"Qu'est-ce que tu fais ?", en:"What are you doing?", cat:"questions"},
  {id:"qu19", fr:"Qu'est-ce qu'il y a ?", en:"What's wrong? / What's up?", cat:"questions"},
  {id:"qu20", fr:"Ça se passe bien ?", en:"Is it going well?", cat:"questions"},
  {id:"qu21", fr:"On fait quoi ?", en:"What are we doing?", cat:"questions"},
  {id:"qu22", fr:"C'est à qui ?", en:"Whose is this?", cat:"questions"},
  {id:"qu23", fr:"C'est quand ?", en:"When is it?", cat:"questions"},
  {id:"qu24", fr:"Tu peux répéter ?", en:"Can you say that again? (to a friend)", cat:"questions"},
  {id:"qu25", fr:"On commence ?", en:"Shall we start?", cat:"questions"}
];

/* Works in the browser (script tag) AND in Node (require) */
if (typeof window !== "undefined") { window.PHRASES = PHRASES; window.CATS = CATS; }
if (typeof module !== "undefined" && module.exports) { module.exports = { PHRASES, CATS }; }
