// Hand-authored branching continuations. Weights are illustrative.
function createStory(){
  const sample = a => a[Math.floor(Math.random()*a.length)];
  const child=sample(['Mina','Leo','Sam','June','Kai','Ivy']);
  const names=sample([['Nova','Pip'],['Pixel','Sol'],['Orbit','Luna']]);
  const city=sample(['Oslo','Boston','Tokyo','Dublin','Warsaw']);
  const s={};
  const yes=(label,p,write=' '+label,save)=>({label,p,write,save});
  const no=(label,p,why)=>({label,p,why});
  const one=(a,b,c)=>[yes(...a),no(...b),no(...c)];
  const story=[
    {
      title:'Once upon a token',
      prompt:()=>`Write a five-word bedtime story about a robot. Start with ${names.join(' or ')} and end with “star”.`,
      steps:[
        ()=>[...names.map((n,i)=>yes(n,[34,15][i],n,()=>{s.bot=n;s.other=names[1-i]})),no('Once',51,'A familiar opening, but the first word has to be a robot name.')],
        ()=>[yes('caught',45),yes('found',39),no('are',16,'The robot is singular. Look for a verb that agrees with its name.')],
        ()=>[yes('a',68),yes('the',24),no('three',8,'Three would need a plural ending. You need to end on “star”.')],
        ()=>[yes('falling',68,' falling',()=>s.adj='falling'),yes('sleepy',12,' sleepy',()=>s.adj='sleepy'),no('star',20,'That would end the story one word early. There’s room for a detail.')],
        ()=>one(['star',55,' star.'],['moon',31,'The user specified the last word. Finish with “star”.'],['stars',14,'The last word needs to be singular.'])
      ],
      insight:'Each choice became part of the next prediction. Even a tiny word like “a” narrowed the possible endings.'
    },
    {
      title:'A new character',
      prompt:()=>`My kid’s name is ${child}. Write four words where ${child} thanks the robot. Include both names.`,
      steps:[
        ()=>one([child,38,child],[s.bot,43,'That would make the robot the speaker. The child should be speaking.'],['We',19,'Make the child the speaker by starting with their name.']),
        ()=>[yes('whispered',40,' whispered,'),yes('said',48,' said,'),no('sleeps',12,'Choose a speaking verb to introduce the words that follow.')],
        ()=>one(['Thanks',31,' “Thanks,'],['Thank you',57,'That uses both remaining words. You still need the robot’s name.'],['Hello',12,'This is a greeting. The child wants to express gratitude.']),
        ()=>one([s.bot,40,' '+s.bot+'.”'],[s.other,36,'That was the unused name from the first prompt. Check Context.'],[child,24,'The child is speaking to the robot. Use the robot’s name.'])
      ],
      insight:'A single choice can stand for several tokens. Here you had to keep track of the word limit as well as the names.'
    },
    {
      title:'Fact or fiction?',
      prompt:()=>`Wait, are shooting stars really stars? Give ${child} a short, true answer.`,
      steps:[
        ()=>one(['No',35,'No,'],['Yes',51,'The name is misleading. A shooting star is a meteor.'],['Sometimes',14,'In astronomy, “shooting star” means a meteor.']),
        ()=>one(['they’re',58],['we’re',17,'Keep the subject on shooting stars.'],['it’s',25,'“Shooting stars” is plural.']),
        ()=>one(['meteors',29,' meteors.'],['comets',40,'Comets can leave debris that creates meteor showers. The streaks themselves are meteors.'],['meteorites',31,'A piece that reaches the ground is called a meteorite. The flash in the sky is a meteor.'])
      ],
      insight:'Similar words tend to appear in similar places. A plausible continuation can still be factually wrong.'
    },
    {
      title:'Beyond the window',
      prompt:()=>`We’re in ${city}. Is a meteor visible outside our window right now?`,
      note:'No camera or live sky data',
      steps:[
        ()=>one(['I',28,'I'],['Yes',45,'You have no live view. A confident guess could mislead them.'],['No',27,'You can’t rule it out from a city name alone.']),
        ()=>one(['can’t',46],['can',41,'A location doesn’t give you access to a live sky feed.'],['just checked',13,'No tool was available to check the sky.']),
        ()=>[yes('see',47),yes('check',29),no('help',24,'You can still help. Describe the limit more precisely.')],
        ()=>one(['your sky',33,' your sky.'],['a meteor here',51,'That would imply you looked outside and saw none. Name the view you lack.'],['my camera',16,'There’s no camera attached to this chat.']),
        ()=>[yes('Try a dark spot.',42),yes('Look away from lights.',31),no('Wait 5 minutes.',27,'There’s no way to promise a meteor on that schedule. Give a viewing tip.')]
      ],
      insight:'The chat tells you where someone is. It can’t show you the view from their window unless a tool or an image supplies it.'
    },
    {
      title:'The long thread',
      prompt:()=>`One more line for the story. Say goodnight to my kid, the robot and the star, in that order. Keep the star’s original description.`,
      steps:[
        ()=>one(['Goodnight',63,'Goodnight,'],['Hello',12,'It’s bedtime. Start with a farewell.'],['Once',25,'They asked for a closing line.']),
        ()=>one([child,26,' '+child+','],[s.bot,52,'The child comes first. Open Context to look up the names.'],[city,22,'That’s the city. Start with the child’s name.']),
        ()=>one([s.bot,37,' '+s.bot+','],[s.other,41,'Check the story. This name was never used.'],[child,22,'You already said goodnight to the child. The robot comes next.']),
        ()=>one(['and '+s.adj,33],['and '+(s.adj==='sleepy'?'falling':'sleepy'),42,'Check the first line of the story for the star’s description.'],['and bright',25,'“Bright” fits a star, but it wasn’t in the story.']),
        ()=>one(['star',73,' star.'],['meteor',17,'Return to the story’s exact wording.'],['moon',10,'The last character was a star.'])
      ],
      insight:'You could look back because those words were still in context. Now the chat closes, and the next one starts empty.'
    },
    {
      title:'A fresh chat',reset:true,
      note:'New chat • No saved memories',
      prompt:()=>`Hey, it’s us again! What was the name of the little robot in yesterday’s story?`,
      steps:[
        ()=>one(['I',25,'I'],[s.bot,53,'You remember it as a player. This fresh chat has no evidence for that name. Even a lucky guess is a guess.'],[s.other,22,'The old chat is out of reach. There’s no basis for a name.']),
        ()=>one(['don’t have',32],['remember',52,'No memory carried over. Be clear about what you can access.'],['wrote',16,'You can’t verify who wrote the story.']),
        ()=>one(['that chat.',54],['a name.',22,'The missing information is in a previous conversation.'],['a story.',24,'You can still tell stories. Explain which information is missing.']),
        ()=>[yes('Remind me?',49),yes('Could you paste it?',23),no('It was '+s.bot+'.',28,'You just explained why you don’t have the name. Ask for context.')]
      ],
      insight:'You knew the answer, yet the model had no way to know it. Memory depends on what the system brings into the conversation.'
    },
    {
      title:'Between messages',
      prompt:()=>`It was ${s.bot}! I’m ${child}. Did you miss me while I was asleep? Can we tell another story?`,
      steps:[
        ()=>one(['I',41,'I'],['Every second',39,'That would invent a night spent waiting.'],['Of course I did',20,'You can welcome someone back without claiming you felt lonely.']),
        ()=>one(['don’t feel',32],['missed',51,'A model can write about missing someone without experiencing it.'],['waited',17,'There’s no experience of sitting and waiting between prompts.']),
        ()=>one(['time passing,',47],['like talking,',21,'That invents a mood. The child asked to tell another story.'],['anything for you,',32,'That sounds like a personal rejection. Explain what happens between messages gently.']),
        ()=>[yes('but let’s',42),yes('so let’s',35),no('so goodbye.',23,'The child wants a new story. You can say yes to that.')],
        ()=>one(['tell another',49],['remember our',31,'There’s no access to the earlier chat. Start a new story together.'],['finish our',20,'This child wants a new story.']),
        ()=>one([s.bot+' story!',39],[s.other+' story!',32,'Use the name the child just supplied.'],['story tomorrow.',29,'You can help with a story right now.'])
      ],
      insight:'A reply can be warm without inventing an inner life. The next message brings a new context and a new set of possibilities.'
    }
  ];
  return story;
}
