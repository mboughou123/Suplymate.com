// Sub-categories and attribute chips under a directory category, one file per category.
//
// Adding a type or a chip is a data change: add a line to the category's file.
// Nothing is stored per supplier; `src/lib/category-filters.ts` reads the types
// from the product names we already list, and a type nobody offers is never shown.

import type { CategoryFilterTree } from "./build";
import { CABLES } from "./cables-electrical";
import { CONSTRUCTION } from "./construction";
import { PARTS } from "./industrial-parts";
import { METALS } from "./metals";
import { PACKAGING } from "./packaging";
import { PIPES } from "./pipes";

export type { CategoryFilterTree, FilterName, FilterNode } from "./build";

export const CATEGORY_FILTERS: CategoryFilterTree[] = [METALS, CABLES, PIPES, PARTS, PACKAGING, CONSTRUCTION];
