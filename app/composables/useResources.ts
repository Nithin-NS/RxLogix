import type { Resource } from '~~/shared/resources'
export const useResources = () => useState<Resource[]>('public-resources', () => [])
