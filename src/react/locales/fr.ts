/**
 * The controls' strings in French: a complete `FieldStrings`, for a host that
 * serves French and has no message catalogue of its own to bridge. Mounted as
 * `<FieldStringsProvider strings={FR_FIELD_STRINGS}>`, or spread under a host's
 * own overrides (`{ ...FR_FIELD_STRINGS, addItem: 'Ajouter une ligne' }`).
 *
 * The count-bearing messages apply French plural rules, where zero and one both
 * take the singular (`0 élément`, `1 élément`, `2 éléments`), and a size is
 * written the French way: `ko` and `Mo`, a decimal comma, a space before them.
 * Both come from `Intl` (`PluralRules`, `NumberFormat`), not hand-written rules.
 * A colon takes the no-break space French typography puts before it, so it
 * never wraps onto a line of its own.
 *
 * Typed as `FieldStrings` rather than `Partial`, so a key added to the contract
 * fails the build here until it is translated.
 */
import type { AbsenceWord } from '../../core';
import type { DropZoneWhat, FieldStrings } from '../field-strings';
import type { FieldTypeWord } from '../field-type';
// A recording's length is written with the same units in French: "47 min", "1 h 05", "34 s".
import { languageName, recordingLength } from './en';

/** What an app's drop zone asks for, one and several of each file kind: "Déposez des images ou parcourez vos dossiers". */
const DROP_WHAT: Record<DropZoneWhat['kind'], readonly [string, string]> = {
  document: ['un fichier', 'des fichiers'],
  image: ['une image', 'des images'],
  audio: ['un enregistrement', 'des enregistrements'],
};

// Plurals and sizes come from the platform's `Intl`, not from hand-written rules: it knows French
// (zero and one take the singular, `ko` and `Mo`, a decimal comma, a narrow no-break space before
// the unit), and it is how every other locale pack added beside this one gets its rules right.
const PLURALS = new Intl.PluralRules('fr');
const BYTES = new Intl.NumberFormat('fr-FR', { style: 'unit', unit: 'byte', unitDisplay: 'long' });
const KILOBYTES = new Intl.NumberFormat('fr-FR', {
  style: 'unit',
  unit: 'kilobyte',
  unitDisplay: 'short',
  maximumFractionDigits: 0,
});
const MEGABYTES = new Intl.NumberFormat('fr-FR', {
  style: 'unit',
  unit: 'megabyte',
  unitDisplay: 'short',
  maximumFractionDigits: 1,
});

// Lists come from `Intl` too: "PDF, JPG et PNG".
const AND = new Intl.ListFormat('fr', { type: 'conjunction' });
/** A verdict's measure as a whole percentage, spaced as French writes it: « 96 % ». */
const PERCENT = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 0 });

/** The noun agreeing with `count`, by French plural rules. */
function plural(count: number, one: string, other: string): string {
  return PLURALS.select(count) === 'one' ? one : other;
}

/** `512 octets`, `36 ko`, `1,4 Mo`, on the English formatter's binary multiples. */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return BYTES.format(bytes);
  if (bytes < 1024 * 1024) return KILOBYTES.format(bytes / 1024);
  return MEGABYTES.format(bytes / (1024 * 1024));
}

/** « a.pdf, b.pdf et c.pdf », or « a.pdf, b.pdf, c.pdf et 4 autres » when some are not named. */
function someNames(names: readonly string[], more: number): string {
  return AND.format(more > 0 ? [...names, `${more} ${plural(more, 'autre', 'autres')}`] : names);
}

const OR = new Intl.ListFormat('fr', { type: 'disjunction' });

/** Les types JSON, comme un refus les nomme. */
const JSON_TYPES: Readonly<Record<string, string>> = {
  boolean: 'true ou false',
  integer: 'un nombre entier',
  number: 'un nombre',
  string: 'un texte',
  array: 'une liste',
  object: 'un objet',
};

/** Ce que doit être un texte auquel la méthode donne un format, par le nom du format. */
const FORMAT_PROBLEMS: Readonly<Record<string, string>> = {
  email: 'Doit être une adresse e-mail.',
  uri: 'Doit être une adresse web complète, comme https://example.com.',
  'date-time': 'Doit être une date et une heure.',
  uuid: 'Doit être un UUID.',
  hostname: 'Doit être un nom d’hôte, comme example.com.',
  ipv4: 'Doit être une adresse IPv4, comme 192.0.2.1.',
  ipv6: 'Doit être une adresse IPv6, comme 2001:db8::1.',
  time: 'Doit être une heure.',
};

/** L’indication d’un texte auquel la méthode donne un format : une valeur de cette forme. */
const FORMAT_PLACEHOLDERS: Readonly<Record<string, string>> = {
  email: 'nom@exemple.fr',
  uri: 'https://',
  uuid: '00000000-0000-0000-0000-000000000000',
  hostname: 'exemple.fr',
  ipv4: '192.0.2.1',
  ipv6: '2001:db8::1',
};

/** A value's type, as a table's header names it. */
const TYPE_NAMES: Readonly<Record<FieldTypeWord, string>> = {
  text: 'Texte',
  number: 'Nombre',
  integer: 'Nombre entier',
  boolean: 'Oui ou non',
  date: 'Date',
  enum: 'Choix',
  document: 'Document',
  image: 'Image',
  audio: 'Audio',
  object: 'Fiche',
  unknown: 'Données',
};

/** Ce qui est arrivé à un élément manquant, pour un seul puis après un nombre. */
const ABSENCE_LABELS: Record<AbsenceWord, readonly [string, string]> = {
  failed: ['N’a pas pu être produit', 'n’ont pas pu être produits'],
  not_attempted: ['Non commencé', 'non commencés'],
  declared_absent: ['Rien à afficher', 'sans rien à afficher'],
  not_provided: ['Non fourni', 'non fournis'],
  missing: ['Manquant', 'manquants'],
};

export const FR_FIELD_STRINGS: FieldStrings = {
  optionalBadge: 'Facultatif',
  selectPlaceholder: 'Choisir…',
  typeValuePlaceholder: 'Saisissez une valeur…',
  writeHerePlaceholder: 'Écrivez ici…',
  jsonHint: 'Saisissez cette valeur en JSON brut.',
  decrease: 'Diminuer',
  increase: 'Augmenter',
  noItemsYet: 'Aucun élément pour le moment',
  addItem: 'Ajouter un élément',
  removeItemAria: (index) => `Supprimer l’élément ${index}`,
  itemsCount: (count) => `${count} ${plural(count, 'élément', 'éléments')}`,
  itemsCountOf: (count, total) => `${count} sur ${total} ${plural(total, 'élément', 'éléments')}`,
  fieldsCount: (count) => `${count} ${plural(count, 'champ', 'champs')}`,
  uploading: 'Envoi en cours…',
  dropToUpload: 'Déposez pour envoyer',
  dropOrBrowse: 'Choisissez un fichier ou déposez-le ici',
  pasteUrlInstead: 'Collez plutôt un lien',
  uploadUnavailable: 'Impossible d’envoyer un fichier ici. Collez plutôt un lien vers le fichier.',
  noAcceptedFormat:
    'Ce formulaire ne peut pas prendre de fichier dans les formats que ce champ accepte.',
  urlPlaceholder: 'https://…',
  fileUrlAria: (label) => (label ? `Lien vers le fichier pour ${label}` : 'Lien vers le fichier'),
  uploadedFile: 'Fichier joint',
  encodedFileSummary: (format, bytes) => `${format} · ${formatBytes(bytes)}`,
  preview: 'Aperçu',
  removeFileAria: 'Retirer le fichier',
  previewUnavailablePdf: 'Aperçu indisponible - ouvrez le fichier pour le consulter.',
  pdfViewerUnavailable: 'Ce navigateur ne peut pas afficher le PDF ici.',
  openInNewTab: 'Ouvrir dans un nouvel onglet',
  openLink: 'Ouvrir',
  documentPdfPreparing: 'Préparation de l’aperçu…',
  documentPdfFailed: 'Impossible de préparer un aperçu.',
  documentPdfUnavailable: 'Aucun aperçu pour ce fichier.',
  pdfPageNotDrawn: 'Cette page n’a pas pu être affichée',
  pdfPagesContinue: (shown, total) =>
    `Le document continue au-delà de ces ${shown} premières pages sur ${total}.`,
  resultAbsent: '—',
  resultAbsentDescription: 'Non renseigné',
  resultUndescribed: 'Aucun descripteur de sortie pour ce pipe — affichage de la valeur brute.',
  toggleRowDetails: (index) => `Afficher ou masquer le détail de la ligne ${index}`,
  rowDetailsColumn: 'Détail',
  copyUrl: 'Copier le lien',
  copyText: 'Copier le texte',
  download: 'Télécharger',
  downloading: 'Téléchargement…',
  downloadIncomplete: (names) =>
    `${
      names.length <= 1
        ? 'Un fichier n’a pas pu être enregistré'
        : `${names.length} fichiers n’ont pas pu être enregistrés`
    }\u00a0: ${names.join(', ')}`,
  downloadFile: (name) => `Télécharger ${name}`,
  downloadFileFailed: 'Le fichier n’a pas pu être enregistré',
  downloadPdf: 'Télécharger le PDF',
  downloadPdfBusy: 'Préparation du PDF…',
  downloadPdfFailed: 'Le PDF n’a pas pu être créé',
  pageLoading: 'Chargement de la page…',
  pageLeftFrame: 'Cette page a tenté de quitter son cadre, elle n’est donc plus affichée ici.',
  downloadHtml: 'Télécharger le HTML',
  fileNameTitle: 'Nom du fichier',
  fileNameCancel: 'Annuler',
  fileNameConfirm: 'Télécharger',
  viewRendered: 'Résultat',
  viewJson: 'JSON',
  copyJson: 'Copier le JSON',
  resultViewGroup: 'Affichage du résultat',
  yes: 'Oui',
  no: 'Non',
  yesProbability: (share) => `Probabilité du oui\u00a0: ${PERCENT.format(share)}`,
  verdictConfidence: (share) => `Confiance\u00a0: ${PERCENT.format(share)}`,
  ratingLevel: (position) => `Niveau ${position}`,
  pageNumber: (position) => `Page ${position}`,
  extractedTable: 'Tableau',
  showJson: 'Afficher le JSON',
  showPicture: 'Afficher l’image',
  showSource: 'Afficher la source',
  showFormatted: 'Afficher la mise en forme',
  showPages: 'Afficher les pages',
  textNumber: (position) => `Texte ${position}`,
  htmlFigure: (caption) => (caption ? `Figure\u00a0: ${caption}` : 'Figure'),
  pageView: 'Vue de la page',
  textAndImages: 'Texte et images',
  pageImages: 'Images',
  imageNotShown: 'L’image n’a pas pu être affichée.',
  searchSources: 'Sources',
  viewImage: (name) => `Voir ${name}`,
  imagePosition: (position, count) => `${position} sur ${count}`,
  previousImage: 'Image précédente',
  nextImage: 'Image suivante',
  openOriginal: 'Ouvrir l’original',
  unsupportedFileType: (formats) =>
    `Ce type de fichier n’est pas pris en charge. Formats acceptés\u00a0: ${formats}.`,
  dropFilesOrBrowse: 'Choisissez des fichiers ou déposez-les ici',
  dropFilesToAdd: 'Déposez pour ajouter les fichiers',
  addFilesAria: (label) => (label ? `Ajouter des fichiers à ${label}` : 'Ajouter des fichiers'),
  filesAdded: (count) => `${count} ${plural(count, 'fichier ajouté', 'fichiers ajoutés')}`,
  filesRefused: (names, more, formats) =>
    `${
      names.length + more === 1
        ? 'Non ajouté, car son type n’est pas pris en charge'
        : 'Non ajoutés, car leur type n’est pas pris en charge'
    }\u00a0: ${someNames(names, more)}. Formats acceptés\u00a0: ${formats}.`,
  filesLeftOut: (names, more, fitted) => {
    const these =
      names.length + more === 1
        ? 'ce fichier n’a donc pas été ajouté'
        : 'ces fichiers n’ont donc pas été ajoutés';
    const room =
      fitted === 0
        ? 'La liste est pleine'
        : `La liste n’avait de place que pour ${fitted} ${plural(fitted, 'fichier', 'fichiers')} de plus`;
    return `${room}, ${these}\u00a0: ${someNames(names, more)}.`;
  },
  oneFileOnly: 'Ce champ accepte un seul fichier.',
  oneFileOnlyInList:
    'Ce champ accepte un seul fichier. Déposez-en plusieurs dans la zone de dépôt de la liste.',
  hideOptionalFields: 'Masquer les champs facultatifs',
  hideOptionalInputs: 'Masquer les entrées facultatives',
  optionalFieldsCount: (count) =>
    `${count} ${plural(count, 'champ facultatif', 'champs facultatifs')}`,
  optionalInputsCount: (count) =>
    `${count} ${plural(count, 'entrée facultative', 'entrées facultatives')}`,
  requiredField: 'Obligatoire',
  incompleteField: 'Incomplet\u00a0: remplissez ses champs obligatoires',
  runWaitsFor: (names, more) => `Remplissez ${someNames(names, more)} pour lancer`,
  uploadFailed: 'Ce fichier n’a pas pu être envoyé. Réessayez.',
  takePhoto: 'Prendre une photo',
  takePhotoAria: (label) => (label ? `Prendre une photo pour ${label}` : 'Prendre une photo'),
  addPage: 'Ajouter une page',
  photoPage: (number) => `Page ${number}`,
  photoImage: 'Photo',
  photoDocument: 'Document',
  retakePhoto: 'Reprendre',
  removePhoto: 'Retirer',
  readingPhoto: 'Lecture de la photo…',
  photoUndecodable:
    'Le format de cette photo ne peut pas être lu ici. Réglez votre appareil photo pour enregistrer en JPEG, ou choisissez plutôt un fichier.',
  photoNotKept: 'Cette photo n’a pas pu être gardée. Reprenez-la ou retirez-la.',
  photoPagesChip: (name, count) => `${name} · ${count} ${plural(count, 'page', 'pages')}`,
  photoChip: (name) => `${name} · photo`,
  chooseFromSource: 'Choisir parmi les fichiers de l’équipe',
  chooseFromSourceAria: (label) =>
    label
      ? `Choisir parmi les fichiers de l’équipe pour ${label}`
      : 'Choisir parmi les fichiers de l’équipe',
  fileSize: formatBytes,
  pageCount: (count) => `${count} ${plural(count, 'page', 'pages')}`,
  fillWithExample: 'Remplir avec un exemple',
  examplesTitle: 'Exemples',
  examplesHint: 'En choisir un remplit le formulaire. Rien ne s’exécute avant que vous le lanciez.',
  examplesLoading: 'Chargement des exemples…',
  examplesFailed: 'Impossible de charger les exemples.',
  examplesNone:
    'Aucun exemple pour le moment. Lancez-le, puis enregistrez l’exécution comme exemple.',
  examplesShown: (count) => `${count} ${plural(count, 'exemple', 'exemples')}`,
  replaceEnteredTitle: 'Remplacer ce que vous avez saisi\u00a0?',
  replaceEnteredDescription: (name) =>
    `Remplir le formulaire avec «\u00a0${name}\u00a0» remplace toutes ses valeurs.`,
  replaceEnteredConfirm: 'Remplacer',
  exampleActions: (name) => `Actions pour ${name}`,
  openExample: 'Ouvrir',
  renameExample: 'Renommer',
  deleteExample: 'Supprimer',
  renameExampleTitle: 'Renommer l’exemple',
  exampleName: 'Nom',
  renaming: 'Renommage…',
  renameFailed: 'Impossible de renommer l’exemple.',
  deleteExampleTitle: (name) => `Supprimer «\u00a0${name}\u00a0»\u00a0?`,
  deleteExampleDescription: 'Cette action est irréversible.',
  deleting: 'Suppression…',
  deleteFailed: 'Impossible de supprimer l’exemple.',
  close: 'Fermer',
  cancel: 'Annuler',
  save: 'Enregistrer',
  tryAgain: 'Réessayer',
  showMore: 'Afficher plus',
  loadingMore: 'Chargement de la suite…',
  loadMoreFailed: 'Impossible de charger la suite.',
  storedTextLoading: (bytes) =>
    bytes === undefined
      ? 'Chargement du texte complet…'
      : `Chargement du texte complet (${formatBytes(bytes)})…`,
  storedTextStart: (bytes) =>
    bytes === undefined
      ? 'Le début d’un texte stocké'
      : `Le début d’un texte stocké de ${formatBytes(bytes)}`,
  storedTextUnloaded: (bytes) =>
    bytes === undefined
      ? 'Ce texte stocké n’a pas pu être chargé. Il commence ainsi\u00a0:'
      : `Ce texte stocké de ${formatBytes(bytes)} n’a pas pu être chargé. Il commence ainsi\u00a0:`,
  storedTextHeld: (bytes) =>
    bytes === undefined ? 'Un texte stocké' : `Un texte stocké de ${formatBytes(bytes)}`,
  storedTextEdit: 'Modifier le texte',
  storedTextReplace: 'Remplacer',
  storedTextEditFailed:
    'Le texte n’a pas pu être chargé. Vous pouvez tout de même lancer avec lui tel quel.',
  storedTextsNotLoaded: (count) =>
    count <= 1
      ? 'Un texte stocké n’a pas pu être chargé\u00a0; le fichier contient son lien à la place.'
      : `${count} textes stockés n’ont pas pu être chargés\u00a0; le fichier contient leurs liens à la place.`,
  generatedMark: 'Généré',
  formMode: 'Formulaire',
  pasteJsonMode: 'Coller du JSON',
  fillModeGroup: (label) => `Comment remplir ${label}`,
  validJson: 'JSON valide',
  notValidJsonYet: 'JSON pas encore valide',
  jsonSentAsText: 'Envoyé comme texte',
  validJsonFields: (matched, total) =>
    `JSON valide · ${matched} ${plural(total, 'champ', 'champs')} sur ${total} ${matched <= 1 ? 'correspond' : 'correspondent'}`,
  validJsonItems: (count) => `JSON valide · ${count} ${plural(count, 'élément', 'éléments')}`,
  validJsonNotList: 'JSON valide · pas une liste',
  validJsonMisshapen: (path) => `JSON valide · ${path} n'a pas la forme de son champ`,
  useThisJson: 'Utiliser ce JSON',
  asManyAsYouLike: 'autant que vous voulez',
  replaceFile: 'Remplacer',
  removeFile: 'Retirer',
  removeNamedFile: (name) => `Retirer ${name}`,
  moreFiles: (more, total) => `+ ${more} de plus · ${total} fichiers en tout`,
  moreImages: (more) => `+${more} de plus`,
  addMoreFiles: 'Ajouter des fichiers',
  addMoreImages: 'Ajouter des images',
  fileSizeExact: (bytes) => `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')}\u00a0Mo`,
  uploadLimit: (bytes) => `${Math.round(bytes / (1024 * 1024))}\u00a0Mo`,
  fileTooLarge: (size, limit) => ` fait ${size}, au-delà de la limite de ${limit} de votre offre.`,
  filesTooLargeCount: (count) => `${count} fichiers`,
  filesTooLarge: (limit, largest) =>
    ` dépassent la limite de ${limit} de votre offre, le plus gros ${largest}.`,
  upgradePlan: 'Changer d’offre',
  dismiss: 'Fermer',
  transcriptNoSpeech: 'Nous n’avons entendu aucune parole dans cet enregistrement.',
  transcriptLanguage: (tag) => languageName(tag, 'fr'),
  transcriptSpeakers: (count) =>
    PLURALS.select(count) === 'one' ? `${count} intervenant` : `${count} intervenants`,
  transcriptCopy: 'Copier',
  transcriptCopied: 'Copié',
  transcriptCopyAria: 'Copier la transcription',
  transcriptText: 'Texte (.txt)',
  transcriptSubtitles: (extension) => `Sous-titres (.${extension})`,
  transcriptDownloadText: 'Télécharger le texte en .txt',
  transcriptDownloadSubtitles: (extension) => `Télécharger les sous-titres en .${extension}`,
  transcriptPlayFrom: (at) => `Lire à partir de ${at}`,
  transcriptLabel: 'Transcription',
  dropRecordingOrBrowse: 'Choisissez un enregistrement ou déposez-le ici',
  otherAudioFormats: (formats) => `${formats.join(', ')} et d’autres fichiers audio`,
  recordingTooLarge: (limit) =>
    `Cet enregistrement est trop lourd\u00a0: la limite est de ${limit}. Enregistrez-le en qualité plus basse, ou coupez-le en deux.`,
  recordingLength,
  playerFor: (name) => `Lecteur de ${name}`,
  playerForRecording: 'Lecteur de l’enregistrement',
  play: 'Lire',
  pause: 'Pause',
  playerPosition: 'Position dans l’enregistrement',
  playerPositionText: (position, length) => `${position} sur ${length}`,
  playerSpeed: 'Vitesse',
  playerSpeedOption: (label) => `Vitesse ${label}`,
  audioCopyPreparing: 'Préparation de l’enregistrement…',
  audioCopyFailed: 'Impossible de charger l’enregistrement.',
  audioCopyUnavailable: 'Votre navigateur ne peut pas lire cet enregistrement.',
  voiceGeneratedByAi: 'Voix générée par IA',
  textReadAloud: 'Texte lu à voix haute',
  copyTextReadAloud: 'Copier',
  copiedTextReadAloud: 'Copié',
  numberLocale: 'fr-FR',
  problemBelowMinimum: (limit) => `Doit valoir au moins ${limit}.`,
  problemAboveMaximum: (limit) => `Doit valoir au plus ${limit}.`,
  problemNotAbove: (limit) => `Doit être supérieur à ${limit}.`,
  problemNotBelow: (limit) => `Doit être inférieur à ${limit}.`,
  problemNotInteger: 'Doit être un nombre entier.',
  problemNotFinite: 'Doit être un nombre fini.',
  problemTooShort: (limit) =>
    `Doit compter au moins ${limit} ${PLURALS.select(limit) === 'one' ? 'caractère' : 'caractères'}.`,
  problemTooLong: (limit) =>
    `Doit compter au plus ${limit} ${PLURALS.select(limit) === 'one' ? 'caractère' : 'caractères'}.`,
  problemPattern: 'N’a pas la forme attendue.',
  problemFormat: (format) => FORMAT_PROBLEMS[format] ?? 'N’a pas la forme attendue.',
  problemNotJson:
    'Ce n’est pas du JSON valide. Vérifiez les guillemets, les virgules et les accolades.',
  problemJsonType: (types) => {
    const taken = types.filter((type) => type !== 'null');
    if (taken.length === 1 && taken[0] === 'object')
      return 'Doit être un objet JSON, écrit entre { et }.';
    if (taken.length === 1 && taken[0] === 'array')
      return 'Doit être une liste JSON, écrite entre [ et ].';
    return `Doit être ${OR.format(taken.map((type) => JSON_TYPES[type] ?? type))}, en JSON.`;
  },
  lengthCounter: (count, max) => `${count} / ${max}`,
  lengthCounterAria: (count, max) =>
    count <= max
      ? `${PLURALS.select(max - count) === 'one' ? `${max - count} caractère restant` : `${max - count} caractères restants`}`
      : `${PLURALS.select(count - max) === 'one' ? `${count - max} caractère en trop` : `${count - max} caractères en trop`}`,
  examplesLabel: 'Exemples',
  useExampleAria: (example) => `Utiliser l’exemple\u00a0: ${example}`,
  formatPlaceholder: (format) => FORMAT_PLACEHOLDERS[format],
  questionPlaceholder: 'Posez votre question…',
  scaleStepAria: (value, max) => `${value} sur ${max}`,
  foldedGroupShow: (count) =>
    PLURALS.select(count) === 'one'
      ? `Afficher ${count} référence ou réglage`
      : `Afficher ${count} références et réglages`,
  foldedGroupHide: 'Masquer les références et réglages',
  pasteScreenshot: 'Coller une capture d’écran',
  pasteNoImage: 'Le presse-papiers ne contient pas d’image.',
  scanPages: 'Numériser des pages',
  uploadFileInstead: 'Envoyez plutôt un fichier',
  webpageUrlAria: (label) =>
    label ? `Adresse de la page web pour ${label}` : 'Adresse de la page web',
  listUrlAria: (label) =>
    label ? `Lien vers un fichier à ajouter à ${label}` : 'Lien vers un fichier à ajouter',
  addLink: 'Ajouter',
  dropZoneLine: ({ kind, many }) => ({
    before: `Déposez ${DROP_WHAT[kind][many ? 1 : 0]} ou `,
    link: 'parcourez vos dossiers',
    after: '',
  }),
  orPasteALink: 'ou collez un lien',
  givenLinkPlaceholder: 'https://… ou pipelex-storage://…',
  linkRefused: 'Utilisez un lien https:// ou pipelex-storage://.',
  cancelLink: 'Annuler le lien',
  pasteALink: 'Coller un lien',
  linkFetchedAtRun: (host) => `${host} · récupéré au lancement de l’exécution`,
  linkReadFromStorage: 'Stockage Pipelex · lu au lancement de l’exécution',
  aggregateSum: 'Total',
  aggregateAverage: 'Moyenne',
  positionColumn: 'Position',
  absenceLabel: (word, count) => {
    const [one, several] = ABSENCE_LABELS[word];
    return count === 1 ? one : `${count} ${several}`;
  },
  absenceExpected: (count) =>
    count === 1
      ? 'Cet élément n’a pas de résultat, et c’est normal.'
      : 'Ces éléments n’ont pas de résultat, et c’est normal.',
  absenceNoReason: 'Aucune raison n’a été donnée.',
  missingCount: (count) => `${count} ${plural(count, 'manquant', 'manquants')}`,
  resultsCount: (results, missing) =>
    `${results} ${plural(results, 'résultat', 'résultats')} · ${missing} ${plural(missing, 'manquant', 'manquants')}`,
  outputMissing: 'L’exécution est terminée, mais ce résultat est manquant.',
  outputNothing: (onlyOutput) =>
    onlyOutput
      ? 'L’exécution s’est terminée sans rien à afficher.'
      : 'Ce résultat n’a rien à afficher.',
  absenceInData: (label, reason) => `manquant · ${label}${reason ? `\u00a0: ${reason}` : ''}`,
  typeName: (type) => TYPE_NAMES[type],
  typeList: (item) => `Liste · ${item}`,
  verdictCountsAria: 'Par verdict',
  recordDetails: 'Détails',
  meterValueText: (value, min, max) => `${value}, entre ${min} et ${max}`,
  sliderUnset: 'Non renseigné',
  scanPagesAria: (label) => (label ? `Numériser des pages pour ${label}` : 'Numériser des pages'),
  pasteUnavailable:
    'Le navigateur n’a pas laissé cette page lire le presse-papiers. Cliquez dans la zone de dépôt et appuyez sur Ctrl+V ou ⌘V.',
  problemNonexistentTime:
    'Cette heure n’existe pas ce jour-là dans votre fuseau horaire\u00a0: on change d’heure. Choisissez-en une autre.',
  problemInItem: (position, problem) => `Élément ${position}\u00a0: ${problem}`,
  runWaitsToFix: (name, problem, more) =>
    `Corrigez ${name} pour lancer\u00a0: ${problem}${more > 0 ? ` Encore ${more} ${plural(more, 'valeur', 'valeurs')} à corriger.` : ''}`,
};
