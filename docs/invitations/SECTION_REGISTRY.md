# Section registry

Royal Lotus currently resolves cover and details by section ID through TemplateSection. Both use positioned image and text layers. Use normal document flow for new content sections and interactive controls.

| Planned family | Kinds | Initial variant candidates |
| --- | --- | --- |
| Introduction | Cover, guest greeting, invitation message, hosts, family, story | Ornate arch, editorial split, floral border, portraits, family cards |
| Event | Event details, countdown, timeline, venue, map, transport/parking, accommodation | Classic or digital clock, alternating or numbered programme, photo card, multi-venue list |
| Hospitality | Dress code, menu, FAQ | Color swatches, illustrated attire, menu courses, disclosure list |
| Media and programme | Gallery, video, speakers/performers | Filmstrip, editorial grid, Polaroid, speaker cards |
| Guest actions | RSVP, guestbook, gift information, contact, calendar, photo sharing, admission pass, thanks, share | Stationery RSVP, playful RSVP, conference registration, closing note |

Opening and optional music are global. Together with these 28 section kinds they cover the requested 30-item inventory. Admission/check-in requires a scope change. Enable a variant only when its renderer, data validation and bilingual fixture exist. Guestbook/wishes and gift QR have scheduled project owners. Hide empty optional sections; enforce required content at publication.

## First editable sections

The optional appearance.sections array stores visible IDs in display order. The default is greeting, details, programme, share. Each ID may appear once and details must appear exactly once. Nest validates the array during writes and before publication. An empty programme renders nothing. InvitationSections renders the same content in the studio, host preview and public guest page. Only the live guest page supplies sharing and QR actions.
