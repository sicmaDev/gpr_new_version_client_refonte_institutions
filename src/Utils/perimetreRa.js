import { loadItemFromSessionStorage } from "./utils";

// RG-11 : un RA n'a pas la main sur un dossier d'une autre agence (il y est seulement invité à une session) :
// il le consulte et peut rejoindre la session. Son périmètre est celui de sa liste de traitement : son agence et
// les agences directement rattachées. Un dossier qui lui est affecté ou transmis reste entre ses mains.
export const raSansMain = (user, props) => {
  if (user?.ra !== true) return false;
  // Le dossier complet d'abord : ouvert par un lien ou rechargé, l'écran n'a pas toujours l'état de la transmission.
  const d = props.selectedItem?.id && props.selectedItem.id === props.id ? props.selectedItem : null;
  const agenceDossier = d?.servicePoint?.libelle ?? props.unit;
  if (!agenceDossier) return false;
  const affecteA = d ? d.treatmentAffectedTo?.firstAndLastName : props.handled_by;
  if (affecteA === user.firstAndLastName) return false;
  const transmise = d ? d.transmitted === true : props.transmitted === "true";
  const transmiseA = d ? d.transmittedTo?.firstAndLastName : props.transmittedTo;
  if (transmise && transmiseA === user.firstAndLastName) return false;
  const agence = user.servicePointDto;
  if (agenceDossier === agence?.libelle) return false;
  const points = loadItemFromSessionStorage("app-ps");
  return !(Array.isArray(points) ? points : []).some(
    (p) => p.libelle === agenceDossier && p.direction_id != null && String(p.direction_id) === String(agence?.id)
  );
};
