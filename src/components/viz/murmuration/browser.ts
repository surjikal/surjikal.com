/// <reference lib="dom" />

import { mountBgViz } from '../viz'
import { mountMurmuration } from './murmuration'

mountBgViz(mountMurmuration, import.meta.hot)
