import type { TerminusDocument } from '../store';
import type { Violation, WriteContext } from './index';

/**
 * CoursePrerequisite (ADR-0096 decision 8), constraint 36 on the spike
 * branch: a course does not require itself. The rule ADR-0080 draws for
 * placement holds here too: the one shape refused is the link whose two ends
 * are one record, and a longer cycle of prerequisites is a mistake in a design
 * that still reads, the linter's to report. The path read stops at a node it
 * has visited (ADR-0074), so a cycle that slipped in hangs no read.
 *
 * Both ends are resolved, not compared as written, so `{ "@ref": "c" }` on
 * both sides, or an id on one and the capture of that same document on the
 * other, is caught too: `resolve` answers one object for one document.
 * The ends' class is constraint 0's.
 */
export async function validateCoursePrerequisite(doc: TerminusDocument, index: number, ctx: WriteContext): Promise<Violation[]> {
  const course = await ctx.resolve(doc.course);
  const prerequisite = await ctx.resolve(doc.prerequisite);
  if (!course || !prerequisite) return [];
  const same = course === prerequisite || (typeof course['@id'] === 'string' && course['@id'] === prerequisite['@id']);
  if (!same) return [];
  return [
    {
      code: 'requires_itself',
      id: typeof doc['@id'] === 'string' ? doc['@id'] : undefined,
      index,
      field: 'prerequisite',
      message: `A course does not require itself${typeof course['@id'] === 'string' ? `: ${course['@id']}` : ''} (ADR-0096 decision 8)`,
    },
  ];
}
