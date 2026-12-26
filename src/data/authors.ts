export interface AuthorProfile {
  name: string;
  role: string;
  credentials: string;
  bio: string;
  image: string;
  url: string;
  identifier: { propertyID: string; value: string };
  alternateName?: string;
  founder?: boolean;
  sameAs: string[];
  links: { label: string; url: string }[];
  knowsAbout: string[];
}

export const authorProfiles: Record<string, AuthorProfile> = {
  'Juliano Lima': {
    name: 'Juliano Lima',
    alternateName: 'Juliano de Rocha e Lima Rodrigues',
    identifier: { propertyID: 'ABMT', value: '182-PR' },
    founder: true,
    role: 'Musicoterapeuta (ABMT 182-PR), escritor e fundador do TerapeutaAI HUB.',
    credentials: 'Administrador, pós-graduado em ABA e TEA e coautor do livro Conexão Autista.',
    bio: 'Atua desde 2019 com saúde mental, neurodesenvolvimento, TDAH e tecnologia aplicada à rotina clínica. Escreve sobre gestão, ética, carreira e inovação para profissionais da saúde.',
    image: '/images/foto-rosto-juliano-lima.webp',
    url: 'https://blog.terapeutaai.com.br/autores/juliano-lima/',
    sameAs: ['https://www.linkedin.com/in/julianolimamt/', 'https://www.instagram.com/julianolima.mt/'],
    links: [
      { label: 'Instagram', url: 'https://www.instagram.com/julianolima.mt/' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/julianolimamt/' },
      { label: 'TerapeutaAI HUB', url: 'https://terapeutaai.com.br' }
    ],
    knowsAbout: ['Musicoterapia', 'ABA', 'TEA', 'TDAH', 'Saúde mental', 'Neurodesenvolvimento', 'Conexão Autista', 'TerapeutaAI HUB', 'Tecnologia para profissionais da saúde']
  },
  'Natassia Pina': {
    name: 'Natassia Pina',
    identifier: { propertyID: 'ABMT', value: '319-PR' },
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
    identifier: { propertyID: 'CRFa', value: '3-10825' },
    role: 'Fonoaudióloga clínica há mais de 30 anos e colunista do Blog TerapeutaAI.',
    credentials: 'Especializada em Transtorno do Espectro Autista (TEA) e no Método Padovan. CRFa 3-10825.',
    bio: 'Escreve sobre Fonoaudiologia, comunicação e desenvolvimento infantil.',
    image: '/images/foto-suely-rodrigues.webp',
    url: 'https://blog.terapeutaai.com.br/autores/suely-rodrigues/',
    sameAs: ['https://www.doctoralia.com.br/perfil/suely-rodrigues'],
    links: [{ label: 'Perfil profissional na Doctoralia', url: 'https://www.doctoralia.com.br/perfil/suely-rodrigues' }],
    knowsAbout: ['Fonoaudiologia', 'Apraxia de fala na infância', 'Transtorno do Espectro Autista', 'Método Padovan', 'Comunicação', 'Desenvolvimento infantil']
  }
};

// A mesma entidade Person é usada nas páginas de autoria e nos artigos.
// Os identificadores refletem os dados profissionais já publicados; não são certificação de registro ativo.
export function authorPerson(profile: AuthorProfile) {
  return {
    '@type': 'Person',
    '@id': profile.url + '#person',
    name: profile.name,
    alternateName: profile.alternateName,
    url: profile.url,
    image: new URL(profile.image, 'https://blog.terapeutaai.com.br').href,
    jobTitle: profile.role.replace(/\.$/, ''),
    identifier: { '@type': 'PropertyValue', ...profile.identifier },
    description: profile.credentials + ' ' + profile.bio,
    affiliation: profile.founder ? { '@type': 'Organization', '@id': 'https://terapeutaai.com.br/#organization', name: 'TerapeutaAI', url: 'https://terapeutaai.com.br' } : undefined,
    sameAs: profile.sameAs.length ? profile.sameAs : undefined,
    knowsAbout: profile.knowsAbout
  };
}
