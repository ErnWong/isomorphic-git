import { InternalError } from '../errors/InternalError.js'
import { readPackIndex } from '../storage/readPackIndex.js'
import { join } from '../utils/join.js'

export async function* _listAllObjects({
  fs,
  cache,
  gitdir,
}) {
  yield* listAllObjectsLoose({
    fs,
    gitdir,
  })
  yield* listAllObjectsPacked({
    fs,
    cache,
    gitdir
  })
}

async function* listAllObjectsLoose({
  fs,
  gitdir,
}) {
  const objectsDir = join(gitdir, 'objects')
  const dirEntries = await fs.readdir(objectsDir)
  const oidPrefixes = dirEntries.filter(x => /^[0-9a-fA-F][0-9a-fA-F]$/.test(x))
  const oidPromises = oidPrefixes.map(async prefix => {
    const oidSuffixes = await fs.readdir(join(objectsDir, prefix))
    return oidSuffixes.map(suffix => prefix + suffix)
  })
  for (const oidPromise of oidPromises) {
    yield* await oidPromise;
  }
}

async function* listAllObjectsPacked({
  fs,
  cache,
  gitdir,
}) {
  let list = await fs.readdir(join(gitdir, 'objects/pack'))
  list = list.filter(x => x.endsWith('.idx'))
  for (const filename of list) {
    const indexFile = `${gitdir}/objects/pack/${filename}`
    const p = await readPackIndex({
      fs,
      cache,
      filename: indexFile,
      getExternalRefDelta,
    })
    if (p.error) throw new InternalError(p.error)
    yield* p.getAllOids()
  }
}
