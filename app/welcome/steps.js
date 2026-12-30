(async () => {
  const { el, svg, know, link, keyStep } = Intro;
  let state = await ask("state"), checked = false;
  const refresh = async () => { const now = await ask('state'), changed = JSON.stringify(now) !== JSON.stringify(state); state = now; return changed; };
  const says = (cls, text, delay) => { const p = el('p', { cls, textContent: text }); p.style.setProperty('--d', `${delay}s`); return p; };
  const brain = keyStep('Zip Build', { has: () => state.key, open: (url) => ask('open', url),
    save: async (key) => { const problem = await ask('key', key); if (problem) throw new Error(problem); await refresh(); } });
  brain.absent=()=>false;
  Intro.start({
    at: state.at, still: state.still, moved: (id) => ask('at', id),
    steps: [

{ id:'meet',move:'big_jump',title:'Meet Zip',text:'Describe a website or a little app. Zip will build a working draft you can try right here.',next:'Show me how'},
{ id:'how',move:'hop',title:'Start with one idea',text:'Try the buttons, ask for changes, then save the version you like.',card:()=>[el('div',{cls:'card chatty'},says('u','Make a tip calculator for two.',.3),says('','Try it in the preview.',1),says('u','Let me split it four ways.',1.7))]},
      { id: 'promise', move: 'look_around', title: 'A quick promise', text: 'Four things to know before Zip starts working.',
        card: () => [el('div', { cls: 'card' },

know(['Your request and current page go to the AI you choose. Leave out private information.', 'Generated code runs in a restricted preview. Review it before opening an export.', 'Zip never publishes for you. You decide what to share.', 'Zip Build is free. Your AI provider may charge you.']),
          el('div', { cls: 'read' }, link('Terms of Service', () => ask('read', 'terms')), link('Privacy Policy', () => ask('read', 'privacy')))),
        !state.agreed && el('label', { cls: 'agree' }, el('input', { type: 'checkbox', checked, onchange: (e) => { checked = e.target.checked; document.querySelector('.next').disabled = !checked; } }), el('span', { textContent: 'I am 18 or older, and I agree to the Terms of Service and Privacy Policy.' }))],
        next: () => (state.agreed ? 'Next' : 'I agree'), locked: () => !state.agreed, disabled: () => !state.agreed && !checked,
        proceed: async () => { if (!state.agreed) { await ask('agree'); await refresh(); } } },
      brain,

{ id:'model',absent:()=>!state.key,move:'hop',title:'Pick your AI',text:'Start with OpenRouter’s free option or search by name. Other providers are in Settings.',
        card: () => (state.key ? [el('div', { cls: 'card' }, modelList({ kind: 'text', load: async () => JSON.parse(await ask('models')).data, current: async () => (await ask('state')).model, choose: (id) => ask('model', id), picked: () => Intro.zip('hop') }))]
          : [el('div', { cls: 'card' }, el('p', { textContent: 'Zip needs his OpenRouter key before you can pick a model. Until then he can only show you a demo.' }), el('button', { cls: 'go', type: 'button', textContent: 'Add my key', onclick: () => Intro.goTo('brain') }))]) },

{id:'sent',move:'look_around',title:'What leaves your Mac?',text:'Build and Fix send your request, the current page and any reported error to your provider. OpenRouter routes them to a model provider. Choose a locally hosted model in Settings for offline work.'},
{id:'done',move:'wave',title:'You’re all set',text:'Try a starter idea or bring your own. No Mac permissions needed.',next:'Open Zip Build'},
],finish:()=>ask('finish')})
})();
