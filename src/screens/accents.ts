import type { Accent } from '../ui/Card';
import type { ShapeName } from '../ui/Shape';

const ACCENTS: Accent[] = ['primary', 'tertiary', 'violet', 'sky', 'rose', 'secondary'];
const SHAPES: ShapeName[] = ['cookie', 'clover', 'flower', 'sunny', 'circle'];

/** Colourful but restrained: each module gets a container colour and an expressive shape. */
export const moduleAccent = (n: number): Accent => ACCENTS[(n - 1) % ACCENTS.length];
export const moduleShape = (n: number): ShapeName => SHAPES[(n - 1) % SHAPES.length];
