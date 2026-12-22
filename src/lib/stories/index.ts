import { konbini } from "./konbini";
import { sharehouse } from "./sharehouse";
import { ramen } from "./ramen";
import { karaoke } from "./karaoke";
import { station } from "./station";
import { izakaya } from "./izakaya";
import type { Story } from "./types";

export const STORIES: Story[] = [konbini, sharehouse, ramen, karaoke, station, izakaya];
export const storyById = (id: string) => STORIES.find((s) => s.id === id);
