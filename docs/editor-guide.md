# Nuxt dashboard

Visit [Admin](http://127.0.0.1:3000/admin) on the development computer. The administrator username is admin. The original password still works. New installations require an initial password of at least 12 characters. Each user can change their own password in Settings → My password. Sign out after editing.

## Careers

1. Open [Locations](http://127.0.0.1:3000/admin/locations), choose **Add location**, enter the office name and country, select Published and save.
2. Open [Jobs](http://127.0.0.1:3000/admin/job_posts), choose **Add job**, enter a title, team and description, then choose the location. An empty application URL uses the local form.
3. Select Published, save and refresh [Careers](http://127.0.0.1:3000/careers/). Closing a location hides all its jobs.
4. Click an existing row to change it. Set the status to Closed to remove a listing from public view while retaining the record.

## Requests

Open Demo requests or Webinar registrations and paste the receipt reference into Search records. Click a row for details. Reload the list for new requests. The dashboard reads the application's configured lead store. Four reserved automated demo test addresses are omitted. Safety reports are separate.

## Editing

Choose a section in Company, Resources or Platform. Save as Draft to keep a record private. Products and domains use registered URLs. Product bodies require three steps on separate lines. Settings includes homepage, navigation and footer text. Revision history retains earlier edits for review.

### Dates and publishing

Administrators can open Settings → Time zone to choose a global zone. The initial value follows the server. New publication and content dates start at the current time. Events and webinars can override the zone and default to an hour in duration. Leave expiry blank unless the content should expire. Changing zones preserves saved instants.

Leave URL slug empty to generate it from the title on save. Duplicate titles receive a numeric suffix. Changing the title keeps a saved slug unless you clear or edit it. Choose Published and save, then use the full English and Japanese links above the records. Scheduled, expired and restricted content still follows the visibility rules. Shared pages link to the relevant section.

Choose Auto translate after the English fields to review Japanese before saving. With existing Japanese, confirm to replace it or cancel to fill only gaps. You can edit Japanese directly. Publishing fills missing Japanese automatically. Review the translation before release, particularly names, medical terminology and text split across formatting changes.

## Media and evidence

Register assets with a file ID, type, rights, expiry and accessibility information. Videos require caption and poster file IDs and a transcript in the localized body. Restricted files remain private and are never linked through the public media proxy. Store only public descriptions of restricted documents in `document` records. Review requests use the separate document queue.

Values, references and certifications require approved claim IDs and expiry dates. Values also require a unit, scope and evidence link. Withdraw permission or expire the record to remove it from public reads and search results. Review the search rebuild and direct URL after withdrawal.

AI examples and agents also require approved claim IDs and expiry dates. The shared homepage decision uses the `example-01` slug. Add workflow, product, input, output, reviewer, model, confidence, correction and outcome to the localized details. Agents require a trigger.

Development fixtures are excluded outside development mode. Replace them with approved client content before release. Native reviewers must approve Japanese text, captions, forms and notices.


## Accounts and permissions

1. Open [Roles & permissions](http://127.0.0.1:3000/admin/roles) and choose Add role or open a starter role. Check permissions for each section, then save.
2. Open [Users](http://127.0.0.1:3000/admin/users). Add a user or select sample.author. Set a password of 12 to 256 characters, select a role and check Enabled. There is no default password for the disabled sample.
3. Test the new account in a private browser window. Saving a role or changing an account revokes the affected sessions.

Author allows blog draft submission only. Blog editor can view, create, edit and publish posts. Careers editor can manage jobs and locations. Only admin manages accounts, roles, overview and revision history. Giving View permission on an inbox exposes that section's private details. Website settings apply immediately on edit. Publishing permits changes to existing live records when combined with Edit. Editing includes View.

### Development examples

The dashboard seed preserves existing edits. Sample receipts beginning with SAMPLE- are read-only examples outside the delivery queue. The dashboard includes them in the inbox counts. Passwords, revision history and receipt records are not public content. Blogs appear under Insights after publication. In a published record, use View page where available and refresh after saving. Claims, certifications, AI examples and media requiring rights or evidence stay in draft until review. Do not represent synthetic material as approved.

## Writing rich content

Open a blog, case study or other content record. Use Body for the main text. Jobs and Locations use Description. Products keep the three workflow lines in Workflow steps and show the additional Body below the hero. Summaries and addresses remain plain text.

Use the toolbar to format selected text, change heading levels, create lists, insert a table or add a link. Use Preview to check the body and the expand icon for a larger workspace. Return to the form and choose Save changes. Users with create-only access can submit a draft for review.

Choose Image, paste an image file or drag one into the editor. Use a PNG, JPEG or WebP image under 8 MB that you have permission to publish. Enter alternative text, optionally add a caption and choose a maximum width. Select an existing image and choose Edit image to change its attributes. Reuse images from the same section through the image picker. Authors without View access can reuse their own uploads. External image links in pasted web content are removed.

Uploads remain in the local article library after a record is closed. A public image URL only works while published website content references the image. Include .data/uploads/articles in private backups with the website database.

## Select, delete and restore

Open a section such as Users, Jobs or Blogs. Use row checkboxes or Select all to select the current search results. Changing the search clears selection. Choose Move to Trash and confirm the count. A trash icon is also available on individual rows and in the record view. A content record includes its translations.

Administrators can open Trash in that section, select rows and choose Restore or Delete permanently. Restoring a previously published item returns it to public view. A trashed user loses current sessions and must sign in again after restoration. Permanent deletion also removes saved record revisions. Independent library assets, backups and messages already handed off to other systems are separate.

The administrator account, fixed settings and history are protected. Reassign users before removing an assigned role. Reassign or permanently remove dependent jobs before deleting a location. Referenced files, media and claims must be detached first. To let another role move items to Trash, grant Delete for that section. Restore and permanent deletion are administrator-only.

## Email setup

1. Under [Email templates](http://127.0.0.1:3000/admin/templates) select a form, then Client confirmation or Admin notification. Edit the subject and message in Automatic, HTML or Plain text mode, preview the example and save each combination. Disable individual notifications if unwanted. Admin notifications can override the default admin address.
2. In [SMTP settings](http://127.0.0.1:3000/admin/smtp) leave delivery off while configuring the provider. Enter the server, port, encryption, login, app password, verified From address and default admin address. Use the encryption and port specified by the provider. Save settings.
3. Choose Verify connection, then Send test email to check the default admin mailbox. The test button asks for confirmation. Check the mailbox and spam folder. Enable delivery and save when ready.
4. Use a new submission to check both recipients. Refresh the delivery log to see the last 100 messages. Accepted means the SMTP server accepted the message. Check the provider for bounces or filtering. Failed deliveries retry up to three attempts, and Retry starts a new attempt. Old submissions made with SMTP off are not backfilled.

The local Nuxt server must be running for delivery and retries. The email queue is separate from the CRM outbox. Keep the private .data/smtp.key file and database secure. Losing the key requires re-entering the SMTP password. No SMTP credentials are bundled.

### Featured images and search results

Use Featured image directly beneath Title and Status in the post editor to upload, replace or remove a landscape image. Add a description for each language. Save the record and open the public link. The public image requires a visible record. Search engine optimization fields override the title and description generated from each language’s title, summary or body. Clear overrides for automatic generation. Grouped records use an entry link for the individual heading image and metadata. Development pages remain excluded from search indexing.

### Testing mail locally

Open [SMTP settings](http://127.0.0.1:3000/admin/smtp) and send a test, then open [Mailpit](http://127.0.0.1:8025/). A new submission using synthetic details should produce one visitor confirmation and one admin notification when both templates are enabled. The development default captures mail on this machine. The addresses shown in Mailpit do not receive messages in their real inboxes.

### Saved email templates

Open [Email templates](http://127.0.0.1:3000/admin/templates) and choose the form and audience. Each of the six forms has a separate library for client confirmations and admin notifications. **New template** starts blank. **Duplicate** copies the current content. Give the template a unique name, save, then choose **Make active** to use it. Saving an edited active template takes effect immediately. A disabled active template turns off that notification.

Select another saved template to edit or rename it. To remove a template, first make a different one active. Select the old version and choose **Delete template**. Confirm to delete it permanently.

Automatic mode detects HTML markup. Choose HTML explicitly for existing plain text templates when pasting HTML. Use tables, headings, inline styles, absolute links and HTTPS images. Put variables such as `{{name}}` in the text. The preview substitutes example data and removes scripts, embedded stylesheets and unsupported markup. Actual HTML email includes a plain text alternative. Different email apps may display styles differently. Test both audiences by sending a synthetic submission to Mailpit.

### Finding and editing posts

Click a sidebar heading to expand or collapse it. Opening one closes the others. Select Resources → Blogs (Insights) or News and open a post. Its featured image appears under Title and Status. Choose Upload featured image, Replace image or Remove image, then save. The post list shows a thumbnail after saving.

Click Author to browse user names, or type to filter and choose with the arrow keys and Enter. Use Escape to cancel. To credit a guest, type a name with no matching user and choose the custom entry. Edit Author (Japanese) separately if needed. Admins can set a public author name in Access → Users. The default uses the username before any @ sign. Existing posts retain the byline saved when the author was selected.

## Bilingual demo collections

On a fresh local database run `npm run seed`, then `npm run demo:populate`. Existing installations only need the second command once. Refresh the site after populating. The command takes a database snapshot before inserting examples and records completion so rerunning it preserves edits and deletions. Keep snapshots and uploads private.

Open [Admin](http://127.0.0.1:3000/admin) and select a collection. Open an entry, edit both language versions as needed, save and follow the public link. The new podcast entries have transcripts only. The extra accounts are disabled and the inbox examples do not send messages. Approval-sensitive examples remain drafts. Replace the fictional material and obtain approval before launch.
