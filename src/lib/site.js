// One place for the site's name and settings. Every page reads from here.
export const site = {
  name: 'Learning Systems Administrators Alliance',
  initials: 'LSAA',
  description: 'A free professional association for LMS administrators in higher ed, K-12 and beyond. Supported by sponsors and advertisers.',
  // Greenhouse sign-ups endpoint for LSAA (see README).
  signupUrl: 'https://greenhouse-beta-blond.vercel.app/api/signups/94e7cef7-6db7-4700-81d5-472b374fa4b7',
  // Until LSAA has its own email (it comes with the domain), people reach us through the form.
  // When the email exists, set it here and the Privacy and Terms pages will show it.
  contactEmail: '',
  // Date the Privacy and Terms pages were last changed.
  policiesUpdated: 'December 29, 2026',
  // false = hidden from search engines, and policies show a "draft" note. Flip only after the
  // domain is set up and a CPA or lawyer has reviewed Privacy and Terms.
  launched: false,
};

// Fixed answer lists. Greenhouse stores whatever we send, so always send this exact wording.
export const roles = [
  'LMS administrator',
  'Instructional designer or technologist',
  'IT or systems',
  'Manager or director',
  'Other',
];
export const platforms = ['Canvas', 'Blackboard', 'D2L Brightspace', 'Moodle', 'Schoology'];
export const lmsChoices = [...platforms, 'More than one', 'Other'];
export const schoolTypes = ['Higher ed', 'K-12', 'Corporate or training', 'Other'];
