import { isFilled } from "@prismicio/client";
import type { GalleryDocument, ProjectDocument } from "../../prismicio-types";

/** The gallery document's ten slot fields, in the order the page shows them. */
const SLOT_FIELDS = [
  "project_one",
  "project_two",
  "project_three",
  "project_four",
  "project_five",
  "project_six",
  "project_seven",
  "project_eight",
  "project_nine",
  "project_ten",
] as const;

/**
 * The project in each of the main gallery's ten slots. A slot is null when the
 * editor left it empty or its project is not in `projects`, which holds none
 * tagged "hide".
 */
export const gallerySlots = (
  gallery: GalleryDocument["data"],
  projects: ProjectDocument[],
): (ProjectDocument | null)[] =>
  SLOT_FIELDS.map((name) => {
    const field = gallery[name];
    if (!isFilled.contentRelationship(field)) return null;
    return projects.find((project) => project.id === field.id) ?? null;
  });
