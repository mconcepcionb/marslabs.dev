import type { ComicCharacter } from './comics';

const CHARACTER_AFFILIATIONS = [
  { id: 'protagonists', label: 'Protagonists' },
  { id: 'aperta-daemonica', label: 'Aperta Daemonica' },
  { id: 'ecclesia-anthropica', label: 'Ecclesia Anthropica' },
  { id: 'independent-demons', label: 'Independent demons' },
  { id: 'human-characters', label: 'Other human characters' },
] as const;

export type CharacterAffiliation = (typeof CHARACTER_AFFILIATIONS)[number]['id'];

export const affiliationLabel = (id: CharacterAffiliation): string =>
  CHARACTER_AFFILIATIONS.find((group) => group.id === id)?.label ?? id;

export const groupCharacters = (characters: ComicCharacter[]) =>
  CHARACTER_AFFILIATIONS.map((group) => ({
    ...group,
    characters: characters.filter((character) => character.data.affiliation === group.id),
  })).filter((group) => group.characters.length > 0);
