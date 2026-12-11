// ABOUT PAGE
// Change these values when you want to update your contact information.
const contactInformation = {
  email: 'kims506@newschool.edu',
  githubUsername: 'kimsarah0417', // Example: 'sarahkim'. Leave empty for the placeholder.
};

function setupAboutPage() {
  const emailLink = document.getElementById('email-link');
  const githubLink = document.getElementById('github-link');

  emailLink.textContent = contactInformation.email;
  emailLink.href = 'mailto:' + contactInformation.email;

  // Only create a working GitHub link if a username has been supplied.
  if (contactInformation.githubUsername !== '') {
    const realGithubLink = document.createElement('a');
    realGithubLink.textContent = '@' + contactInformation.githubUsername;
    realGithubLink.href = 'https://github.com/' + contactInformation.githubUsername;
    realGithubLink.target = '_blank';
    realGithubLink.rel = 'noopener noreferrer';
    githubLink.replaceWith(realGithubLink);
  }
}
