import type { VocabWord } from '../data/vocabulary';

export interface GeneratedSpeech {
  paragraphs: string[];
  featuredWords: string[];
}

export function buildOneMinuteSpeech(viewedWords: VocabWord[], variation = 0): GeneratedSpeech {
  if (viewedWords.length === 0) {
    return {
      paragraphs: [
        'Quando falamos com clareza, honestidade e respeito, cada palavra ganha força para aproximar pessoas e abrir caminhos novos.',
        'Respire fundo, olhe nos olhos de quem escuta e compartilhe a sua mensagem com firmeza tranquila.',
      ],
      featuredWords: [],
    };
  }

  // Use the last up to 6 viewed words so the 1-minute speech stays natural and focused
  const pool = viewedWords.slice(-6);
  const w = pool.map((item) => item.word);

  if (w.length === 1) {
    return {
      featuredWords: w,
      paragraphs: [
        `Hoje quero conversar com vocês sobre o valor da palavra ${w[0]} na forma como nos expressamos diante de qualquer público.`,
        `Muitas vezes pensamos que falar bem exige frases complicadas, mas a verdade é bem mais simples: quando trazemos ${w[0]} para as nossas conversas diárias, quem escuta entende melhor e sente confiança.`,
        `Comece hoje mesmo. Na sua próxima conversa ou reunião, lembre-se de aplicar ${w[0]} com calma, olhar atento e sinceridade. É assim que transformamos ideias em ações reais.`,
      ],
    };
  }

  if (w.length === 2) {
    return {
      featuredWords: w,
      paragraphs: [
        `Hoje quero falar sobre como ${w[0]} e ${w[1]} caminham juntos sempre que queremos ser ouvidos com atenção verdadeira.`,
        `Quando unimos ${w[0]} na preparação com ${w[1]} na entrega da mensagem, nossas ideias ganham força sem precisar de exageros nem pressa.`,
        `Sejamos claros, honestos e firmes: é praticando um pouco de ${w[0]} e ${w[1]} em voz alta todos os dias que construímos confiança e levamos outros a acreditar junto conosco.`,
      ],
    };
  }

  if (w.length === 3) {
    return {
      featuredWords: w,
      paragraphs: [
        `Hoje quero compartilhar uma reflexão simples ligando três ideias essenciais: ${w[0]}, ${w[1]} e ${w[2]}.`,
        `Quando iniciamos uma conversa guiados por ${w[0]} e sustentados por ${w[1]}, o nosso público percebe respeito e preparo logo nos primeiros segundos.`,
        `E ao somar ${w[2]} no fechamento, nossa fala ganha calor humano, inspira confiança e convida quem escuta a dar o próximo passo junto conosco.`,
      ],
    };
  }

  // 4 or more words
  const isClassicFour =
    w.length === 4 &&
    w[0] === 'Persuasão' &&
    w[1] === 'Coerência' &&
    w[2] === 'Convicção' &&
    w[3] === 'Eloquente';

  if (isClassicFour && variation % 2 === 0) {
    return {
      featuredWords: w,
      paragraphs: [
        `Hoje quero falar sobre a ${w[0]} que nasce da ${w[1]}. Quando defendemos uma ideia com ${w[2]}, nossa fala torna-se ${w[3]}, capaz de inspirar e convencer sem imposição.`,
        `Sejamos claros, honestos e firmes: é assim que construímos confiança e levamos outros a acreditar junto conosco.`,
      ],
    };
  }

  const extraWords = w.slice(4);
  const templates = [
    [
      `Hoje quero falar sobre o poder de unir ${w[0]} e ${w[1]} na hora de defender uma boa ideia. Quando falamos com ${w[2]}, nossa mensagem torna-se naturalmente mais ${w[3]}, capaz de inspirar e convencer sem imposição.`,
      extraWords.length > 0
        ? `Ao longo da conversa, trazer ${extraWords.join(' e ')} para os exemplos do dia a dia aproxima ainda mais quem está ouvindo.`
        : `Não precisamos de discursos complicados para tocar uma sala inteira; basta respeito pelo tempo de todos e exemplos verdadeiros.`,
      `Sejamos claros, honestos e firmes: é assim que construímos confiança duradoura e levamos outras pessoas a acreditar e agir junto conosco.`,
    ],
    [
      `Em qualquer conversa importante, tudo começa quando colocamos ${w[0]} ao lado de ${w[1]}. Essa base firme dá espaço para falar com ${w[2]} sem perder a leveza.`,
      `Quem escuta percebe rapidamente a diferença quando usamos ${w[3]}${extraWords.length > 0 ? `, junto com ${extraWords.join(', ')},` : ''} para tornar cada ponto fácil de entender e aplicar.`,
      `Pratique hoje em voz alta, faça pequenas pausas para respirar e confie na sua própria voz: cada palavra bem escolhida constrói uma ponte nova.`,
    ],
  ];

  const chosen = templates[variation % templates.length];
  return {
    featuredWords: w,
    paragraphs: chosen,
  };
}
