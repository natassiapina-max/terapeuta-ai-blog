export interface AuthorProfile {
  name: string;
  role: string;
  credentials: string;
  bio: string;
  image: string;
  url: string;
  sameAs: string[];
  links: { label: string; url: string }[];
  knowsAbout: string[];
}

export const authorProfiles: Record<string, AuthorProfile> = {
  'Juliano Lima': {
    name: 'Juliano Lima',
    role: 'Musicoterapeuta (ABMT 182-PR), escritor e fundador do TerapeutaAI HUB.',
    credentials: 'Administrador, pós-graduado em ABA e TEA e coautor do livro Conexão Autista.',
    bio: 'Atua desde 2019 com saúde mental, neurodesenvolvimento, TDAH e tecnologia aplicada à rotina clínica. Escreve sobre gestão, ética, carreira e inovação para profissionais da saúde.',
    image: '/images/foto-rosto-juliano-lima.webp',
    url: 'https://blog.terapeutaai.com.br/autores/juliano-lima/',
    sameAs: ['https://www.linkedin.com/in/julianolimamt/', 'https://www.instagram.com/julianolima.mt/', 'https://terapeutaai.com.br'],
    links: [
      { label: 'Instagram', url: 'https://www.instagram.com/julianolima.mt/' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/julianolimamt/' },
      { label: 'TerapeutaAI HUB', url: 'https://terapeutaai.com.br' }
    ],
    knowsAbout: ['Musicoterapia', 'ABA', 'TEA', 'TDAH', 'Saúde mental', 'Neurodesenvolvimento', 'Conexão Autista', 'TerapeutaAI HUB', 'Tecnologia para profissionais da saúde']
  },
  'Natassia Pina': {
    name: 'Natassia Pina',
    role: 'Musicoterapeuta (ABMT 319-PR), Neuropsicopedagoga e autora do Blog TerapeutaAI.',
    credentials: 'Graduanda em Terapia Ocupacional.',
    bio: 'Sua participação no blog é voltada à rotina terapêutica, à comunicação com famílias e ao trabalho em equipes multidisciplinares.',
    image: '/images/foto-natassia-pina.webp',
    url: 'https://blog.terapeutaai.com.br/autores/natassia-pina/',
    sameAs: [],
    links: [],
    knowsAbout: ['Musicoterapia', 'Neuropsicopedagogia', 'Rotina terapêutica', 'Comunicação com famílias', 'Equipes multidisciplinares']
  },
  'Suely Rodrigues': {
    name: 'Suely Rodrigues',
    role: 'Fonoaudióloga clínica há mais de 30 anos e colunista do Blog TerapeutaAI.',
    credentials: 'Especializada em Transtorno do Espectro Autista (TEA) e no Método Padovan. CRFa 3-10825.',
    bio: 'Escreve sobre Fonoaudiologia, comunicação e desenvolvimento infantil.',
    image: '/images/foto-suely-rodrigues.webp',
    url: 'https://blog.terapeutaai.com.br/autores/suely-rodrigues/',
    sameAs: [],
    links: [],
    knowsAbout: ['Fonoaudiologia', 'Apraxia de fala na infância', 'Transtorno do Espectro Autista', 'Método Padovan', 'Comunicação', 'Desenvolvimento infantil']
  }
};
