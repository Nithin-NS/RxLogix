# Workbook verification

Source is the Requirements sheet in RxLogix_Website_Requirements.xlsx. The 113 IDs, priorities, feature names and implementation file references were checked against the [tracker](requirements.md). The workbook was opened read-only. The implementation status reflects local coverage. The evidence column names the scope of the automated or source check. It does not certify untested criteria or client acceptance. See [test evidence](test-evidence.md) for browser checks and limitations.

The local crawl checked 318 English and Japanese pages, 21 image references, 20 field guide downloads and an unknown route.

- Implemented locally — 89
- Partial — 13
- Deferred — 1
- Blocked — 9
- Monitoring prepared — 1

## Development inventory

Counts are per record, excluding Trash and separate Japanese translations. Job and office counts use the current dashboard collections. The published column records editorial status. Additional publication gates remain in force. Inbox counts include only fictional messages.

| Collection | Records | Published |
|---|---:|---:|
| events | 12 | 12 |
| webinars | 12 | 12 |
| insights | 12 | 12 |
| case-studies | 11 | 11 |
| podcasts | 11 | 11 |
| publications | 11 | 11 |
| news | 11 | 11 |
| product | 14 | 14 |
| domain | 8 | 8 |
| profile | 11 | 11 |
| privacy | 13 | 3 |
| milestone | 11 | 11 |
| document | 11 | 11 |
| safety | 11 | 0 |
| value | 11 | 0 |
| reference | 11 | 0 |
| certification | 11 | 0 |
| ai-agent | 13 | 0 |
| ai-example | 11 | 0 |
| film | 1 | 0 |
| locations | 12 | 12 |
| job_posts | 12 | 12 |
| files | 15 | — |
| media_register | 10 | — |
| members | 11 | — |
| roles | 10 | — |
| claims | 14 | — |
| Inbox · demo | 11 | — |
| Inbox · registration | 11 | — |
| Inbox · careers | 11 | — |
| Inbox · partner | 11 | — |
| Inbox · support | 11 | — |
| Inbox · documentRequests | 11 | — |

## Requirement checks

| ID | Workbook acceptance criterion | Local check | Implementation status | Remaining work |
|---|---|---|---|---|
| NAV-01 | Logo returns home. Platform, Solutions, PVOne.AI, Interact and Company appear in order. One click opens the demo form on desktop and mobile. | Desktop and mobile menu order, home navigation and one-action demo links | Implemented locally | Official logo and final brand approval |
| NAV-02 | Open Platform and select each module in two clicks. On mobile, opening the menu exposes all module links without another expansion. | Source review only | Implemented locally | Client acceptance |
| NAV-03 | Touch and keyboard open each menu. Escape closes it and restores focus. Only one menu is open at a time. | Source review only | Implemented locally | Client acceptance |
| NAV-04 | Parent links open the correct index. Screen readers identify the current page. The sticky header leaves target headings visible. | Source review only | Implemented locally | Client acceptance |
| NAV-05 | Each link opens the intended page or preference panel in both languages. No placeholder links remain. | Source review only | Implemented locally | Client acceptance |
| NAV-06 | Check each template against the approved design. Logo proportions match the source. Text stays legible over images and reduced motion disables decorative transitions. | Public layouts, motion and reduced motion tested | Partial | Approved brand assets and design sign-off |
| NAV-07 | Count words in every English section introduction. Each is 30 words or fewer. Expand and collapse supporting content without losing the page position. | 140 English lead paragraphs ≤30 words and keyboard disclosure test | Implemented locally | Maintain copy limits as editors add content |
| HOM-01 | Headline has at most 10 words. In a proposed 10-second test, at least four of five new visitors identify RxLogix as a drug safety technology provider. | EN/JA pages and headings | Partial | Five-person first-visit test |
| HOM-02 | Play, pause, captions, transcript and close work. Escape restores focus. No audio starts automatically. A failed load leaves the transcript available. | Synthetic film, captions, pause, focus return and failed-load transcript | Implemented locally | Approved film and rights; local film is synthetic |
| HOM-03 | Labels read 3 Core Products, 14 Connected Modules, 8 Domains and 1 Intelligence Layer. Links open the product list, full module list, Solutions and PVOne.AI respectively. | EN/JA pages and headings + four statistic links | Implemented locally | Client acceptance |
| HOM-04 | Each opens the matching PV Case Management, PV Reports or PV Signal page. Explore the Platform opens the full platform index. | EN/JA pages and headings | Implemented locally | Client acceptance |
| HOM-05 | All eight labels match the Solutions index. Each opens its own domain page using keyboard or touch. | EN/JA pages and headings | Implemented locally | Client acceptance |
| HOM-06 | The visual distinguishes suggestion from decision. The detail link opens the same example on PVOne.AI. | EN/JA pages and headings | Implemented locally | Client acceptance |
| HOM-07 | Each number has a unit, qualified scope and a link to evidence. Unapproved metrics stay hidden. | Linked four-week training calculation and claim gate tests | Implemented locally | Approved metrics, scope and evidence; section suppresses unapproved figures |
| HOM-08 | Each item has current permission. Certification details open in Trust Center. Expired approvals disappear from the page. | Current permission and expiry gate plus Trust Center links | Implemented locally | Current permissions and approved references; no unapproved logos shown |
| HOM-09 | The result and customer attribution match the linked case study. Unpublishing it removes the teaser. | Case study teaser sourced from the published record and matching outcome | Implemented locally | Approved measured case study and attribution |
| HOM-10 | Published items link to their detail pages. Expired events leave the upcoming list. Drafts stay hidden. | Published resource links, date filtering and draft suppression | Implemented locally | Published client content and CMS staging validation |
| HOM-11 | One click opens the same form as the header and records the homepage as the source when permitted. | EN/JA pages and headings | Implemented locally | Client acceptance |
| PLA-01 | Filters return 4, 5, 4 and 1 items respectively. All restores 14 distinct links, including the three core products. | EN/JA pages and headings | Implemented locally | Client acceptance |
| PLA-02 | Selecting a product reveals its connected modules. A text alternative provides the same links. PVOne.AI is not counted as a module. | EN/JA pages and headings | Implemented locally | Client acceptance |
| PLA-03 | On each of 14 pages verify one clear benefit, a workflow, supporting evidence and at least one relevant link. Product approves any AI statement and dependencies. | 14 product benefit pages, related links and fictional workflow evidence | Implemented locally | Product review of claims, evidence and AI dependencies |
| PLA-04 | Every image has alternative text. Each overview is 60–90 seconds with captions and transcript. No customer or patient identifiers appear. | 14 user-controlled 60-second illustrated tours with captions and transcripts | Implemented locally | Approved screenshots and media rights; illustrations use synthetic data |
| PLA-05 | Load all 14 URLs directly. Each returns HTTP 200, links back to Platform and opens the demo form with that module selected. | 14 product pages and demo parameters in both languages | Implemented locally | Client acceptance |
| MOD-01 | The example identifies the missing detail, the follow-up response and the reviewed case. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-02 | Two sample reports show distinct priorities with a reason and next action. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-03 | A sample exchange identifies sender, recipient and acknowledgement. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-04 | A synthetic follow-up form shows the requested item and its return to case review. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-05 | Visitors can view a periodic summary and a one-off query with its result. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-06 | The example identifies pending workload and a task requiring attention. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-07 | The example shows the initial finding, responsible role and resolution. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-08 | The example connects an input table to a report section and final output. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-09 | An example shows the parties, obligation, due date and responsible role. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-10 | A sample alert shows supporting cases, assessment and recorded disposition. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-11 | One example pairs the risk with a mitigation action and follow-up measure. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-12 | A chart and text summary identify the same population, period and result. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-13 | A synthetic trial example identifies the event, study group and review question. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| MOD-14 | A diagram traces two sources to PV Reports and PV Signal. The page identifies DataHub as shared. | EN/JA pages and headings + workflow and demo parameter | Implemented locally | Client acceptance |
| SOL-01 | All shows eight unique links. Filtering by a module returns only mapped domains. Reset restores all eight. | EN/JA pages and headings | Implemented locally | Client acceptance |
| SOL-02 | Each page links to at least one product and passes the domain to the demo form. Show market availability and label future features separately. | Eight product mappings, contextual demos and market training scope | Implemented locally | Product review of domain availability |
| DOM-01 | Example identifies the event report and follow-up question. Verify the proposed PV Case Management link with Product before publication. | Concrete bilingual training record, mapped module and preselected demo | Implemented locally | Product approval of the proposed mapping |
| DOM-02 | Example identifies the species and suspected reaction. Verify the proposed PV Case Management link with Product before publication. | Concrete bilingual training record, mapped module and preselected demo | Implemented locally | Product approval of the proposed mapping |
| DOM-03 | Example identifies the device model and incident description. Verify the proposed PV Triage link with Product before publication. | Concrete bilingual training record, mapped module and preselected demo | Implemented locally | Product approval of the proposed mapping |
| DOM-04 | Example identifies the product and reported skin reaction. Verify the proposed PV Signal link with Product before publication. | Concrete bilingual training record, mapped module and preselected demo | Implemented locally | Product approval of the proposed mapping |
| DOM-05 | Example identifies the quality complaint and associated safety concern. Verify the proposed PV Quality link with Product before publication. | Concrete bilingual training record, mapped module and preselected demo | Implemented locally | Product approval of the proposed mapping |
| DOM-06 | Example identifies the evidence question and supporting analysis. Verify the proposed PV Analytics link with Product before publication. | Concrete bilingual training record, mapped module and preselected demo | Implemented locally | Product approval of the proposed mapping |
| DOM-07 | Example identifies the inquiry and potential safety follow-up. Verify the proposed PV Portal link with Product before publication. | Concrete bilingual training record, mapped module and preselected demo | Implemented locally | Product approval of the proposed mapping |
| DOM-08 | Example identifies the intended dose and reported dose. Verify the proposed PV Reports link with Product before publication. | Concrete bilingual training record, mapped module and preselected demo | Implemented locally | Product approval of the proposed mapping |
| PVO-01 | Each of three product links opens a reviewed use case with input, output and the person responsible for the decision. | Three workflow examples with inputs, outputs, reviewers and product links | Implemented locally | Product review of AI use cases |
| PVO-02 | Select a workflow to see matching agents. A selected agent shows a sample task, required review and related module. Unreleased agents are labeled. | Three workflow filters, six selectable training tasks and release labels | Implemented locally | Approved agent inventory and release status |
| PVO-03 | A reviewer can trace the original suggestion, model version, reviewer edit and recorded decision. The example links to a demo. | Synthetic version, confidence, edit, recorded decision and demo link | Implemented locally | Product review of synthetic model example |
| VAL-01 | Every claim opens a case study, approved reference or release note. Visitors can reach Build vs. Buy, ROI and Trust Center. | Linked review exercise, comparison, ROI and trust navigation | Implemented locally | Approved supporting references |
| VAL-02 | Both options use the same categories. Expand cost, ongoing work and AI questions independently. Links to ownership costs and a webinar work. | EN/JA pages and headings | Implemented locally | Client acceptance |
| VAL-03 | One-time and recurring costs are separated for both options. The example includes the time period, currency and assumptions. | EN/JA pages and headings | Implemented locally | Client acceptance |
| VAL-04 | Equal cost inputs produce zero difference. Negative amounts trigger errors. Changing the period recalculates annual and cumulative totals. | EN/JA pages and headings | Deferred | Workbook marks Later |
| VAL-05 | For a synthetic benefit of 150 and cost of 100, ROI displays 50%. Zero cost shows unavailable. Published examples link to approved evidence. | 50 percent ROI, zero-cost handling and traceable simulated baseline | Implemented locally | Approved customer baseline and result |
| VAL-06 | Each reference matches approved wording and date. Missing permissions suppress names and logos. No endorsement is implied. | EN/JA pages and headings | Partial | Authorized regulator wording and permissions |
| VAL-07 | Newest releases appear first. Product filters and links to release notes work. Planned features are labeled separately. | Newest releases first, product filters and working detail links | Implemented locally | Approved production release records |
| VAL-08 | Only current certifications display with scope and dates. Restricted documents require a reviewed request and have no public download URL. | EN/JA pages and headings | Partial | Current certifications and reviewed restricted-document process |
| RES-01 | Combine two filters and reload the URL. Results persist. An empty list offers Reset. Back restores filters after opening an item. | EN/JA pages and headings | Implemented locally | Client acceptance |
| RES-02 | Result includes scope, period and source. Related product and demo links work. Anonymous studies contain no identifying assets. | Synthetic study scope, source, period, weekly data, product and demo links | Implemented locally | Approved measured case studies |
| RES-03 | An upcoming session opens registration. After the event, registration closes and a published replay plays with captions. | Registration window, replay, captions, transcript and recovery | Implemented locally | Approved recordings and speakers; CMS staging test |
| RES-04 | Upcoming events sort earliest first. Passing the end time moves the event to the archive and removes booking. | Date sort, archive filters and booking cutoff | Implemented locally | Approved venue and meeting details; staging test |
| RES-05 | Play, seek and pause work by keyboard. The transcript remains readable if audio fails. | Keyboard play, seek, pause and readable fallback transcript | Implemented locally | Approved podcast audio and guest details |
| RES-06 | Article loads directly and appears under its topic. Related article and product links open the stated destinations. | EN/JA pages and headings + article covers | Implemented locally | Client acceptance |
| RES-07 | Selecting a publication opens the matching accessible file. Retired files disappear from listings and search. | 20 localized field guides, withdrawal filter and library links | Implemented locally | Approved accessible files and metadata |
| RES-08 | Newest item appears first. Its URL opens directly and approved homepage features update after publication. | EN/JA pages and headings + date order | Implemented locally | Client acceptance |
| COM-01 | Leadership, Locations, Careers, Partners and Contact are reachable from Company. Facts match approved copy. | Company directory links and fictional milestones | Implemented locally | Approved milestones and company facts |
| COM-02 | Selecting each profile opens the corresponding biography. Closing it restores focus. Unpublished people disappear. | All profile dialogs, names and exact trigger focus after Escape | Implemented locally | Approved profiles, portraits and permissions |
| COM-03 | Each regional filter shows only matching offices. Operations confirms addresses and tests each contact link. | Region filters checked against office data and contact paths | Implemented locally | Operations-approved office details |
| COM-04 | Open roles link to the correct application. Closed roles disappear. No matches offers a reset. | Application targets, closed-role exclusion and empty-state reset | Implemented locally | Approved recruitment feed and application destinations |
| COM-05 | A test inquiry reaches the designated partner queue and displays confirmation without generating a demo request. | Separate local partner queue and confirmation workflow | Implemented locally | Approved partner routing and sandbox verification |
| COM-06 | Test each option. Every destination matches the selected purpose. Safety inquiries bypass marketing forms. | Five contact destinations and isolated safety form | Implemented locally | Approved safety procedure and destination |
| DEM-01 | Valid details submit with consent unchecked. Product context remains editable. Show privacy and safety links. Exclude uploads and clinical free text. | EN/JA pages and headings | Implemented locally | Client acceptance |
| DEM-02 | Blank fields and invalid email show accessible inline errors. Focus moves to the first error. Valid entries remain and no record is created. | EN/JA pages and headings | Implemented locally | Client acceptance |
| DEM-03 | Double-click and refresh yield one request and one reference. Simulated storage failure shows Retry without a success message. | EN/JA pages and headings | Implemented locally | Client acceptance |
| DEM-04 | Reference matches the saved request. Reload creates no new lead. No personal data appears in the URL or tracking events. | EN/JA pages and headings | Implemented locally | Client acceptance |
| DEM-05 | Compare a test record with the form and campaign URL in the sandbox. Missing optional values remain blank. Consent reflects the submitted choice. | Source review only | Blocked | Salesforce sandbox credentials and field mapping approval |
| DEM-06 | Test US, India, Japan and an unmapped country. Existing contacts keep their owner. Unmapped records enter the fallback queue. | Source review only | Blocked | Salesforce sandbox queues and existing-owner test |
| DEM-07 | Simulate an outage. An alert identifies the request. Recovery creates one record with the original reference and receipt time. | Source review only | Blocked | Salesforce outage and Operations alert integration |
| UTI-01 | PVR returns PV Reports and PVCM returns PV Case Management. Drafts stay hidden. Unknown terms offer categories and Contact. | Search ranking checked for four queries | Implemented locally | Client acceptance |
| UTI-02 | Switching language retains the equivalent page. Native review covers all templates. Japanese demo requests reach the Japan team. | EN/JA pages and headings | Partial | Native Japanese review and Japan routing test |
| UTI-03 | Test all choices. Where consent is required, optional tracking waits for approval and stops after withdrawal. Verify retention settings against the approved policy. | EN/JA pages and headings | Partial | Privacy-approved regional notices and retention |
| UTI-04 | A fictional report records receipt time, restricted transfer and acknowledgement under the approved procedure. No case details enter marketing analytics. | Strict synthetic input, local restricted queue and simulated acknowledgement | Implemented locally | Safety-lead approval and restricted handoff procedure |
| UTI-05 | A missing URL returns HTTP 404 and all three recovery options work in the selected language. | HTTP 404 confirmed | Implemented locally | Client acceptance |
| DEL-01 | An editor publishes an approved webinar without code and restores the previous version. Public search excludes drafts and previews. | Isolated webinar publication, previous version restoration and draft exclusion | Implemented locally | Staging workflow rehearsal |
| DEL-02 | Test expired, unsupported and approved items. Only approved current claims publish. Authors cannot approve their own restricted claims. | Contributor identity, separate review, unsupported evidence and expiry checks | Implemented locally | Legal review of production wording and rights |
| DEL-03 | Crawl all templates. Metadata matches visible copy. Structured data validates. Sitemap excludes staging, private files and drafts. English and Japanese alternates are reciprocal. | Titles, descriptions, reciprocal language links, WebPage schema and sitemap exclusions | Partial | External structured-data validation and production crawl |
| DEL-04 | Retained URLs load directly or through one permanent redirect. Crawl finds no broken internal links. Check existing Japanese URLs and key downloads. | 320 distinct internal page and file paths | Partial | Legacy URL, download, backlink and traffic exports |
| DEL-05 | Complete the demo journey with keyboard and screen reader at 200% zoom. Check captions, menus and forms. Resolve documented A and AA failures on each template. | Source review only | Partial | Manual screen-reader, 200% zoom and WCAG audit |
| DEL-06 | At 360, 768, 1024 and 1440 px verify no clipping, overlap or sideways scrolling. Menus, filters, media and demo submission remain usable. | Source review only | Partial | Real-device and full browser matrix sign-off |
| DEL-07 | For each template, run three cold mobile tests on a fixed 4G profile. Median load event occurs in under 3 seconds. Record profile and results. | Mobile load test, 50 of 50 medians under 3 seconds | Implemented locally | Verify the full template set on staging. See docs/demo-load.json for local results. |
| DEL-08 | At the 75th percentile check LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. Report insufficient data separately and assign missed targets. | Source review only | Monitoring prepared | Launch, consent approval and sufficient field samples |
| DEL-09 | HTTP redirects to HTTPS. Editors cannot administer users. Excess test requests are throttled. No secrets in client files or personal data in logs. | Source review only | Partial | HTTPS, MFA, edge limits and staging security review |
| DEL-10 | Restore a scheduled snapshot in staging. Compare a page, image and form configuration with the originals. A failed backup alerts IT. | Source review only | Partial | Scheduled staging backup, restore and alert drill |
| DEL-11 | One permitted test journey emits each event once. A rejected form emits no success event. No field values appear in tracking requests. | Exactly five consented events, invalid form and consent withdrawal checks | Implemented locally | Consented events tested locally; retention approval and staging verification |
| DEL-12 | Trace one synthetic campaign through a demo and opportunity. Monthly reporting includes pipeline by source and meetings per 100 requests. Zero requests shows unavailable. | Source review only | Partial | Salesforce sandbox opportunity and reporting integration |
| DEL-13 | Record content, privacy, IT and sales sign-off. Rehearsal restores the old site and verifies a working demo form before DNS changes. | Source review only | Blocked | Client sign-off and staging rollback rehearsal |
| DEL-14 | Record both test runs and Salesforce receipt IDs. Unresolved lead loss triggers the rehearsed rollback and owner notification. | Source review only | Blocked | Authorized launch and 24-hour verification |
| USA-01 | “Manage cases”, “Prepare reports” and “Detect signals” each open the matching product directly. All three links work without watching the film. | Source review only | Implemented locally | Client acceptance |
| USA-02 | Selecting 14 or Connected Modules opens the same unfiltered list. Selecting 1 or Intelligence Layer opens PVOne.AI. All four links show keyboard focus. | Source review only | Implemented locally | Client acceptance |
| USA-03 | Platform lists products by task. Solutions lists domains. Interact exposes Webinars, Case Studies, Events and Podcasts directly. No nested menus or hover-only links. | Source review only | Implemented locally | Client acceptance |
| USA-04 | At 360 px, one tap opens the menu and one selects a product. No horizontal swiping or extra expansion is needed. Tap targets measure at least 44 × 44 CSS pixels. | Source review only | Implemented locally | Client acceptance |
| USA-05 | At 390 × 844 and 1440 × 900, the product name, benefit and demo action are visible before scrolling. Expanding details keeps the heading in view. | Source review only | Implemented locally | Client acceptance |
| USA-06 | Each of eight domain pages links directly to a reviewed product. Back restores the selected domain. No visitor must know a module acronym. | Source review only | Implemented locally | Client acceptance |
| USA-07 | From the homepage, opening Interact and selecting Webinars displays the webinar list in two actions. Upcoming sessions show Register and recordings show Watch. | Source review only | Implemented locally | Client acceptance |
| USA-08 | “aggregate reporting” and “PVR” return PV Reports in the first three results. “PV Reprots” offers PV Reports. Selecting the suggestion opens the correct page. | Search ranking checked for four queries | Implemented locally | Client acceptance |
| USA-09 | Filter Interact by Webinars and PV Reports, open a result and go back. Both selections and the same result remain visible. Clear all restores the full list. | Source review only | Implemented locally | Client acceptance |
| USA-10 | Start from PV Signal. Enter an invalid email and submit. Focus moves to email, all other fields persist and correcting the email allows one successful submission. | Source review only | Implemented locally | Client acceptance |
| USA-11 | With optional cookies declined, a visitor can browse products, play a public webinar and open the demo form. No floating element covers the action or keyboard focus. | Source review only | Implemented locally | Client acceptance |
| USA-12 | Record device, first click, time, completion and wrong turns per task. At least four of five per device must finish each task unaided. Retest failed tasks after fixes. | Source review only | Blocked | Recruit and test first-time participants on staging |
| USA-13 | Reach PV Reports in 20 seconds or less without hints. Apply the per-device pass threshold and attach results. | Source review only | Blocked | Recruit and test first-time participants on staging |
| USA-14 | Start the matching recording within 30 seconds without hints. Apply the per-device pass threshold and attach results. | Source review only | Blocked | Recruit and test first-time participants on staging |
| USA-15 | Open the form in one action and reach confirmation within 60 seconds with PV Signal selected. Apply the per-device threshold and verify a single sandbox receipt. | Source review only | Blocked | Recruit and test first-time participants on staging |
