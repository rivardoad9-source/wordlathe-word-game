// Workshop 1 of 8, Apprentice Bench: 15 work orders, par 2 to 3.
// Written by tools/gen-workshops.mjs (do not edit by hand); every par is proved by solver.js.
export const APPRENTICE_BENCH = {"id":1,"name":"Apprentice Bench","blurb":"Three plain tools: flip, cut, add. Learn that every stop must be a word.","newTool":null,"tools":["flip","cut","add"],
  orders: [
    {"start":"bean","target":"bans","par":2,"hand":[{"kind":"add","letter":"s"},{"kind":"add","letter":"e"},{"kind":"cut"}],"solution":[{"card":2,"at":1,"word":"ban"},{"card":0,"at":3,"word":"bans"}]},
    {"start":"speak","target":"peaks","par":2,"hand":[{"kind":"add","letter":"p"},{"kind":"add","letter":"s"},{"kind":"cut"}],"solution":[{"card":2,"at":0,"word":"peak"},{"card":1,"at":4,"word":"peaks"}]},
    {"start":"bets","target":"bent","par":2,"hand":[{"kind":"cut"},{"kind":"add","letter":"n"},{"kind":"cut"}],"solution":[{"card":0,"at":3,"word":"bet"},{"card":1,"at":2,"word":"bent"}]},
    {"start":"buss","target":"buys","par":2,"hand":[{"kind":"cut"},{"kind":"add","letter":"e"},{"kind":"add","letter":"y"}],"solution":[{"card":0,"at":2,"word":"bus"},{"card":2,"at":2,"word":"buys"}]},
    {"start":"user","target":"used","par":2,"hand":[{"kind":"add","letter":"d"},{"kind":"add","letter":"e"},{"kind":"cut"}],"solution":[{"card":2,"at":3,"word":"use"},{"card":0,"at":3,"word":"used"}]},
    {"start":"nuns","target":"noun","par":2,"hand":[{"kind":"cut"},{"kind":"flip"},{"kind":"add","letter":"o"}],"solution":[{"card":0,"at":3,"word":"nun"},{"card":2,"at":1,"word":"noun"}]},
    {"start":"park","target":"trap","par":3,"hand":[{"kind":"flip"},{"kind":"add","letter":"t"},{"kind":"add","letter":"g"},{"kind":"cut"}],"solution":[{"card":3,"at":3,"word":"par"},{"card":1,"at":3,"word":"part"},{"card":0,"at":0,"word":"trap"}]},
    {"start":"warp","target":"draw","par":3,"hand":[{"kind":"add","letter":"d"},{"kind":"flip"},{"kind":"cut"},{"kind":"cut"}],"solution":[{"card":3,"at":3,"word":"war"},{"card":1,"at":0,"word":"raw"},{"card":0,"at":0,"word":"draw"}]},
    {"start":"tend","target":"nest","par":3,"hand":[{"kind":"add","letter":"s"},{"kind":"add","letter":"i"},{"kind":"flip"},{"kind":"cut"}],"solution":[{"card":3,"at":3,"word":"ten"},{"card":2,"at":0,"word":"net"},{"card":0,"at":2,"word":"nest"}]},
    {"start":"next","target":"tens","par":3,"hand":[{"kind":"flip"},{"kind":"cut"},{"kind":"add","letter":"s"},{"kind":"flip"}],"solution":[{"card":1,"at":2,"word":"net"},{"card":3,"at":0,"word":"ten"},{"card":2,"at":3,"word":"tens"}]},
    {"start":"acid","target":"dial","par":3,"hand":[{"kind":"flip"},{"kind":"flip"},{"kind":"cut"},{"kind":"add","letter":"l"}],"solution":[{"card":2,"at":1,"word":"aid"},{"card":3,"at":0,"word":"laid"},{"card":1,"at":0,"word":"dial"}]},
    {"start":"own","target":"not","par":3,"hand":[{"kind":"flip"},{"kind":"flip"},{"kind":"add","letter":"t"},{"kind":"cut"}],"solution":[{"card":2,"at":0,"word":"town"},{"card":3,"at":2,"word":"ton"},{"card":1,"at":0,"word":"not"}]},
    {"start":"trip","target":"pint","par":3,"hand":[{"kind":"flip"},{"kind":"add","letter":"n"},{"kind":"cut"},{"kind":"cut"}],"solution":[{"card":2,"at":1,"word":"tip"},{"card":0,"at":0,"word":"pit"},{"card":1,"at":2,"word":"pint"}]},
    {"start":"stars","target":"rants","par":3,"hand":[{"kind":"flip"},{"kind":"add","letter":"n"},{"kind":"cut"},{"kind":"cut"}],"solution":[{"card":3,"at":4,"word":"star"},{"card":0,"at":0,"word":"rats"},{"card":1,"at":2,"word":"rants"}]},
    {"start":"stop","target":"poet","par":3,"hand":[{"kind":"add","letter":"p"},{"kind":"flip"},{"kind":"add","letter":"e"},{"kind":"cut"}],"solution":[{"card":3,"at":0,"word":"top"},{"card":1,"at":0,"word":"pot"},{"card":2,"at":2,"word":"poet"}]},
  ],
};
