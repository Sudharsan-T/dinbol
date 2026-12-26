# AWS Amplify deploy notes

Status today. Nothing is deployed. No AWS account work has been done from this scaffold. No secrets exist in this repo and none are needed for the demo.

## Why Amplify fits

DinBol is a static page today. Amplify Hosting can serve it from the public repo and give a live link for judges. The build file `amplify.yml` already sits in the repo root. It skips the build step and serves the four site files.

## Steps when deployment is approved

1. Push this folder to a fresh public GitHub repo with the MIT licence file included.
2. Open AWS Amplify in the AWS console and choose the option to host a web app.
3. Connect the GitHub repo and pick the main branch.
4. Keep the build settings that Amplify reads from `amplify.yml`.
5. Add no environment variables. The demo needs none.
6. Start the first deploy and wait for the live link.
7. Open the live link on a phone and on a laptop. Speak a sample day in Chrome and type a sample day in another browser.
8. Paste the live link into the submission form and the article only after that check passes.

## Cost guard

Stay on the free tier for the hackathon. Set a billing alert in AWS before the first deploy. The static site should cost nothing at demo traffic. Do not add paid services without a clear reason.

## Only if time remains

Account sync would be the next Amplify step. That means sign in and saved days across devices. Add it only after the live demo, video and article are safe. A working simple app beats a half built smart one.
