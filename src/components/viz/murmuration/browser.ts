/// <reference lib="dom" />

import { mountBgViz } from '../bg-viz'
import { mountMurmuration } from './murmuration'

mountBgViz(mountMurmuration, import.meta.hot)
