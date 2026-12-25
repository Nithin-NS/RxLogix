import {describe,it,expect} from 'vitest'
import {localDateTime,toInstant,slugify,publishedPath} from '../../shared/publishing'
describe('Publishing dates and permalinks',()=>{
  it('displays an instant in the configured zone and treats legacy times as UTC',()=>{
    expect(localDateTime('2026-03-31T20:00:00','Asia/Kolkata')).toBe('2026-04-01T01:30')
    expect(toInstant('2026-04-01T01:30','Asia/Kolkata')).toBe('2026-03-31T20:00:00Z')
    expect(localDateTime('2026-03-31T20:00:00Z','Asia/Tokyo')).toBe('2026-04-01T05:00')
  })
  it('rejects missing or repeated local times instead of silently scheduling the wrong hour',()=>{
    expect(()=>toInstant('2026-03-08T02:30','America/New_York')).toThrow()
    expect(()=>toInstant('2026-11-01T01:30','America/New_York')).toThrow()
  })
  it('creates readable paths and respects the site route structure',()=>{
    expect(slugify("  Team’s Café: June 2026! ")).toBe('teams-cafe-june-2026')
    expect(slugify('!!!')).toBe('post')
    expect(publishedPath('job_posts','developer')).toBe('/careers/developer/')
    expect(publishedPath('insights','summer')).toBe('/insights/summer/')
    expect(publishedPath('profile','reviewer')).toBe('/leadership/?entry=reviewer#profile-reviewer')
  })
})
