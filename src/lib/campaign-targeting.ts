import { prisma } from "@/lib/prisma"

export interface GeoTargets {
  geoTargetingType: string
  targetCountries: string[]
  targetStates: string[]
  targetCities: string[]
  targetPincodes: string[]
}

/** What is wrong with the chosen places, in words for the advertiser, or null if they are fine. */
export async function findGeoTargetProblem(targets: GeoTargets): Promise<string | null> {
  switch (targets.geoTargetingType) {
    case "COUNTRY":
      return problemWith("country", "countries", targets.targetCountries, (ids) =>
        prisma.country.count({ where: { id: { in: ids }, isActive: true } }))
    case "STATE":
      return problemWith("state", "states", targets.targetStates, (ids) =>
        prisma.state.count({ where: { id: { in: ids }, isActive: true } }))
    case "CITY":
      return problemWith("city", "cities", targets.targetCities, (ids) =>
        prisma.city.count({ where: { id: { in: ids }, isActive: true } }))
    case "PINCODE":
      return problemWith("pincode", "pincodes", targets.targetPincodes, async (pincodes) => {
        const found = await prisma.postalCode.groupBy({
          by: ["pincode"],
          where: { pincode: { in: pincodes }, isActive: true },
        })
        return found.length
      })
    default:
      return null
  }
}

async function problemWith(
  one: string,
  many: string,
  values: string[],
  countKnown: (values: string[]) => Promise<number>
): Promise<string | null> {
  const chosen = [...new Set(values)]
  if (!chosen.length) return `Select at least one ${one}`
  return (await countKnown(chosen)) === chosen.length ? null : `One or more selected ${many} are unavailable`
}

/** Names of the chosen places, for showing on campaign pages. */
export async function getTargetNames(targets: GeoTargets): Promise<string[]> {
  const select = { id: true, name: true }

  switch (targets.geoTargetingType) {
    case "COUNTRY":
      return namesInOrder(targets.targetCountries, (ids) => prisma.country.findMany({ where: { id: { in: ids } }, select }))
    case "STATE":
      return namesInOrder(targets.targetStates, (ids) => prisma.state.findMany({ where: { id: { in: ids } }, select }))
    case "CITY":
      return namesInOrder(targets.targetCities, (ids) => prisma.city.findMany({ where: { id: { in: ids } }, select }))
    case "PINCODE":
      return targets.targetPincodes
    default:
      return ["Global"]
  }
}

async function namesInOrder(
  ids: string[],
  find: (ids: string[]) => Promise<Array<{ id: string; name: string }>>
): Promise<string[]> {
  const names = new Map((await find(ids)).map((row) => [row.id, row.name]))
  return ids.map((id) => names.get(id) || id)
}
