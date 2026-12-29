// What a visitor picked under a category, and which choices still lead to a
// result. Runs in the browser too, so the matching words stay out of this file.

export type FilterChoice = {
  /** Path of the chosen type, such as `metals/steel/plate`; "" for every type. */
  type: string;
  /** Chosen chips, such as `finish:galvanized`. */
  attributes: string[];
};

export const NO_CHOICE: FilterChoice = { type: "", attributes: [] };

export type FilterOption = {
  id: string;
  name: string;
  /** A chip offered only once one of these types is chosen, such as the hardness of wear plate. */
  under?: string[];
};

/** One category's choices, named in the visitor's language. */
export type CategoryOptions = {
  /** First part of every type id. */
  id: string;
  category: string;
  types: FilterOption[];
  attributes: FilterOption[];
};

/** Everything the suppliers page needs to offer the choices. */
export type DirectoryFilters = {
  options: CategoryOptions[];
  /** By supplier id: the type and chip ids of each of its products. */
  tags: Record<string, string[][]>;
};

/** `metals/steel/plate` sits under `metals/steel`. */
export const parentOf = (typeId: string) => typeId.slice(0, typeId.lastIndexOf("/"));

/** True when `id` is the type at `path` or one above it. */
export const isOnPath = (id: string, path: string) => `${path}/`.startsWith(`${id}/`);

/** True when a chip suits the chosen type. */
export const suits = ({ under }: FilterOption, type: string) => !under || under.some((id) => isOnPath(id, type));

/** `finish:galvanized` belongs to `finish`; a type belongs to no attribute. */
const attributeOf = (id: string) => id.slice(0, Math.max(0, id.indexOf(":")));

/**
 * True for a product (given as its type and chip ids) that has the type and
 * every attribute. Two picks in one attribute (round, square) mean either.
 */
export function matchesChoice(tags: string[], { type, attributes }: FilterChoice): boolean {
  if (type && !tags.includes(type)) return false;
  return attributes.every((picked) =>
    attributes.some((id) => attributeOf(id) === attributeOf(picked) && tags.includes(id)),
  );
}

/**
 * The choices worth showing: those that suit the chosen type and still lead to
 * a result, plus the ones already picked. `results` holds the products behind
 * each result: several for a supplier, one for a product. A chip that every
 * remaining result carries is left out, because picking it would change nothing.
 */
export function openOptions(options: CategoryOptions, results: string[][][], choice: FilterChoice): CategoryOptions {
  // Judge an option without the picks it would replace (type) or widen (same attribute).
  const remaining = new Map<string, string[][][]>();
  const without = (attribute: string) => {
    let left = remaining.get(attribute);
    if (!left) {
      const others = {
        type: attribute ? choice.type : "",
        attributes: choice.attributes.filter((id) => attributeOf(id) !== attribute),
      };
      left = results
        .map((products) => products.filter((tags) => matchesChoice(tags, others)))
        .filter((products) => products.length > 0);
      remaining.set(attribute, left);
    }
    return left;
  };
  const shown = (option: FilterOption) => {
    const { id } = option;
    if (isOnPath(id, choice.type) || choice.attributes.includes(id)) return true;
    if (!suits(option, choice.type)) return false;
    const attribute = attributeOf(id);
    const left = without(attribute);
    const count = left.filter((products) => products.some((tags) => tags.includes(id))).length;
    return count > 0 && (!attribute || count < left.length);
  };
  return { ...options, types: options.types.filter(shown), attributes: options.attributes.filter(shown) };
}
