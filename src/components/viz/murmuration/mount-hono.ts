/// <reference lib="dom" />

import { mountBgViz } from '../bg-viz'
import { mountMurmuration } from './murmuration'

mountBgViz('murmuration', mountMurmuration, import.meta.hot)
