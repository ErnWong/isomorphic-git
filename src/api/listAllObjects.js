// @ts-check
import '../typedefs.js'

import { FileSystem } from '../models/FileSystem.js'
import { _listAllObjects } from '../storage/listAllObjects.js'
import { assertParameter } from '../utils/assertParameter.js'
import { join } from '../utils/join.js'

export async function* listAllObjects({
  fs: _fs,
  dir,
  gitdir = join(dir, '.git'),
  cache = {},
}) {
  try {
    assertParameter('fs', _fs)
    assertParameter('gitdir', gitdir)

    const fs = new FileSystem(_fs)
    yield* _listAllObjects({
      fs,
      cache,
      gitdir,
    })
  } catch (err) {
    err.caller = 'git.listAllObjects'
    throw err
  }
}
