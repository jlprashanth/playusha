import type { MockPage, MockPageId } from '../../types';
import { login } from './login';
import { orders } from './orders';
import { products } from './products';

/** Every mock page the locator gym can render, by id. */
export const mockPages: Record<MockPageId, MockPage> = { login, products, orders };
