/** Listas cerradas. Los valores coinciden con los de la web (`ciap-frontend-web/src/lib/labels.ts`); una prueba lo comprueba. */
export const areas = [
  { value: 'ia', title: 'Inteligencia artificial' },
  { value: 'datos', title: 'Ciencia de datos' },
  { value: 'agentes', title: 'Agentes y automatización' },
  { value: 'software', title: 'Desarrollo de software' },
  { value: 'cloud', title: 'Cloud y DevOps' },
  { value: 'robotica', title: 'Robótica e IoT' },
  { value: 'investigacion', title: 'Investigación' },
];

export const eventCategories = [
  { value: 'taller', title: 'Taller' },
  { value: 'curso', title: 'Curso o bootcamp' },
  { value: 'charla', title: 'Charla o panel' },
  { value: 'competencia', title: 'Hackathon o concurso' },
  { value: 'jornada', title: 'Conferencia o jornada' },
  { value: 'feria', title: 'Feria o exposición' },
  { value: 'visita', title: 'Visita técnica' },
  { value: 'presentacion', title: 'Presentación de proyectos' },
  { value: 'induccion', title: 'Inducción' },
  { value: 'reconocimiento', title: 'Reconocimiento' },
  { value: 'integracion', title: 'Integración' },
  { value: 'social', title: 'Labor social' },
  { value: 'otra', title: 'Otra actividad' },
];

export const audiences = [
  { value: 'publico', title: 'Público general' },
  { value: 'espol', title: 'Comunidad ESPOL' },
  { value: 'miembros', title: 'Miembros del club' },
];

export const projectStatuses = [
  { value: 'desarrollo', title: 'En desarrollo' },
  { value: 'terminado', title: 'Terminado' },
];

export const personRoles = [
  { value: 'activo', title: 'Miembro activo' },
  { value: 'graduado', title: 'Graduado' },
  { value: 'docente', title: 'Docente (sale solo en la directiva)' },
];

/** Facultades y carreras de grado publicadas en espol.edu.ec. */
const careersByFaculty: Record<string, string[]> = {
  FIEC: [
    'Ciencia de Datos e Inteligencia Artificial',
    'Computación',
    'Electricidad',
    'Electrónica y Automatización',
    'Telecomunicaciones',
    'Telemática',
  ],
  FIMCP: ['Alimentos', 'Ingeniería Industrial', 'Materiales', 'Mecánica', 'Mecatrónica'],
  FCNM: ['Estadística', 'Ingeniería Química', 'Logística y Transporte', 'Matemática'],
  FCSH: ['Administración de Empresas', 'Arqueología', 'Auditoría y Control de Gestión', 'Economía', 'Turismo'],
  FICT: ['Geología', 'Ingeniería Civil', 'Minas', 'Petróleos'],
  FADCOM: [
    'Animación Digital y Videojuegos',
    'Diseño Gráfico',
    'Diseño de Productos',
    'Producción para Medios de Comunicación',
  ],
  FCV: ['Biología', 'Ingeniería Agrícola y Biológica', 'Nutrición y Dietética'],
  FIMCM: ['Acuicultura', 'Ingeniería Naval', 'Oceanografía'],
};

const facultyNames: Record<string, string> = {
  FIEC: 'Ingeniería en Electricidad y Computación',
  FIMCP: 'Ingeniería en Mecánica y Ciencias de la Producción',
  FCNM: 'Ciencias Naturales y Matemáticas',
  FCSH: 'Ciencias Sociales y Humanísticas',
  FICT: 'Ingeniería en Ciencias de la Tierra',
  FADCOM: 'Arte, Diseño y Comunicación Audiovisual',
  FCV: 'Ciencias de la Vida',
  FIMCM: 'Ingeniería Marítima y Ciencias del Mar',
};

export const faculties = Object.entries(facultyNames).map(([value, name]) => ({ value, title: `${value}, ${name}` }));

export const OTHER_CAREER = 'otra';
export const careers = [
  ...Object.entries(careersByFaculty).flatMap(([faculty, names]) =>
    names.map((name) => ({ value: name, title: `${name} (${faculty})` })),
  ),
  { value: OTHER_CAREER, title: 'Otra' },
];

export const isCareerOf = (career: string, faculty: string) =>
  career === OTHER_CAREER || (careersByFaculty[faculty]?.includes(career) ?? false);
