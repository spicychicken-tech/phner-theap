# Proposal and Architecture Design
 
- **Team:** Team 5 (Spicy Chicken)
- **App name:** Phner Theap
- **Team repository URL:** https://github.com/spicychicken-tech/phner-theap
- **Report written by:** TODO
- **Date:** 23 December 2026
 
## 1. The problem and the users
 
Printed invitations take time and money to produce and deliver, and hosts have difficulty knowing who will attend. Phner Theap lets a **host** design an invitation in Khmer or English, share it by link or QR code and track replies. A **guest** opens it and replies without an account, and an **admin** manages templates and content. The app needs cloud infrastructure because invitations must be reachable at any time from any phone, traffic rises when a host shares a link, and uploaded photos need storage and processing.
 
## 2. Features
 
### Minimum features (we commit to these)
 
| # | User story | How we will show it works in the demo |
|---|---|---|
| 1 | As a host, I want to add a photo to my invitation so that guests can see it quickly on their phones. | Upload a photo, then show the resized image and thumbnail in S3 and the image in the invitation. |
| 2 | As a host, I want to create an invitation from a template so that I do not design from nothing. | Choose a template, edit the text, save and reopen. |
| 3 | As a host, I want to publish and share my invitation so that guests can open it. | Publish, then open the link or QR code on a phone. |
| 4 | As a guest, I want to reply without an account so that the host knows if I am coming. | Send an RSVP and show it in the host's totals. |
 
### Stretch goals (only after the minimum works)
 
- Queued reminder and reply emails (EventBridge and Lambda).
- Online payment and plans.
- Video upload with AWS Elemental MediaConvert, and media delivery with CloudFront.
 
## 3. Architecture
 
<!-- Required: replace YOUR_ARCHBOARD_SHARE_URL with the link from Share > Create read-only link > Copy link. Keep both lines below. -->
[Explore the architecture in Archboard](https://archboard.rathpisey.site/share/EwSStxoNCeYO5IQLQtjvtg)
 
![Architecture diagram](../architecture/architecture.svg)
 
The Next.js sites and the NestJS API run on two EC2 instances in private subnets behind a load balancer. Data is in MongoDB Atlas, outside AWS.
 
### How a request moves through it
 
User story 1:
 
1. The host's browser sends an upload request to `team5-alb`.
2. `team5-alb` forwards it to `team5-app-server-a` or `team5-app-server-b`.
3. The API checks the host, creates an asset record in `team5-mongodb` and returns a presigned upload URL.
4. The browser uploads the photo directly to `team5-uploads-<account-id>` under `uploads/images/`.
5. The host sees the processed photo in the invitation.
 
**Event flow.** When an object is created under `uploads/images/` in `team5-uploads-<account-id>`, it triggers the Lambda function `team5-process-invitation-image`, which checks the file, removes location data, writes a display image and a thumbnail under `processed/` and updates the asset record. The output prefix differs from the trigger prefix, so the function cannot trigger itself.
 
### Design decisions
 
| Decision | Why | What we give up |
|---|---|---|
| Two Availability Zones | The app stays reachable if one zone fails. | A second instance costs more. |
| MongoDB Atlas as the database | Our code and database design already use MongoDB. | Data leaves AWS, and we depend on another provider and outbound internet access. |
| Lambda for image processing | Resizing does not use the web servers' CPU and memory. | The result appears a little later, and retries must be handled. |
| Direct upload to S3 with a presigned URL | Large files do not pass through the API. | The file is checked only after it arrives. |
| One NAT gateway | It lets private instances reach Atlas at a lower cost than two. | If its zone fails, the other instance loses the database connection. |
 
### If one Availability Zone fails
 
The load balancer sends requests to the instance in the other zone, and S3 and Lambda keep running. If the failed zone holds our NAT gateway, the remaining instance cannot reach the database until we create a gateway in its zone.
 
## 4. AWS services
 
| Service | Block name(s) in the diagram | What it does in our app | Why this service (one line) |
|---|---|---|---|
| VPC | `team5-vpc`, `team5-public-a`, `team5-public-b`, `team5-app-a`, `team5-app-b` | Separates public and private resources. | Only the load balancer accepts internet requests. |
| Application Load Balancer | `team5-alb` | Shares requests between two servers. | Health checks skip a failed server. |
| EC2 | `team5-app-server-a`, `team5-app-server-b` | Run the web sites and API. | Full control of the Node.js runtime. |
| NAT gateway | `team5-nat` | Gives private servers outbound access. | No inbound access is needed. |
| S3 | `team5-uploads-<account-id>` | Stores uploads and processed images. | Durable file storage with upload events. |
| Lambda | `team5-process-invitation-image` | Processes each uploaded photo. | Runs only when a photo arrives. |
 
## 5. Cost estimate
 
Estimate for one month in `us-east-1`.
 
- **Shared link to the estimate:** [Link Cost Estimate](https://calculator.aws/#/estimate?id=fe694041d4236ca3967d67b648c1a25de445f3d4)
- **Monthly total (USD):** 99.99 if everything runs all month (730 hours)
- **The three most expensive items:**
 
| Item | Settings | Monthly cost (USD) |
|---|---|---|
| NAT gateway | 1 gateway, 730 hours, 5 GB processed | 33.08 |
| EC2 | 2 x t3.small, Linux, On-Demand, 730 hours | 30.37 |
| Application Load Balancer | 1 load balancer, 730 hours, 1 LCU | 22.27 |
 
The rest of the total is 3 public IPv4 addresses (10.95), 2 x 20 GB gp3 disks (3.20) and 5 GB in S3 (0.12). Lambda is expected to stay within its free tier. MongoDB Atlas is outside AWS and is planned on its free tier.
 
![Pricing Calculator estimate summary](images/01-cost-estimate.png)
 
**Staging budget: 50 USD on the AWS Learner Lab.** The full setup costs about 0.13 USD per running hour, so we run it only during work sessions. We plan up to 20 hours a week for three weeks, about 12 USD including storage, and pause to review if spending reaches 40 USD. At the end of every session we delete the NAT gateway and the load balancer, release unused Elastic IP addresses and stop the EC2 instances.
 
## 6. Team and roles
 
| Member | Student ID | Role | Owns in the diagram | Backup for |
|---|---|---|---|---|
| SOK KIMHENG | e20221601 | Infrastructure | VPC, subnets, load balancer, instances | Events |
| SAN MEYHIENG | e20220677 | Backend | API | Database |
| PHE RITHIKA | e20220245 | Frontend | Web sites and how they call the API | Backend |
| SOENG PRAKBORMEY | e20221730 | Database and events | Database, S3, Lambda | Infrastructure |
| SAR VICHADA | e20220514 | Quality and documents | Diagram file, README, this report | Frontend |
 
## 7. Risks
 
| Risk | What we will do if it happens |
|---|---|
| The Learner Lab does not allow a service or role. | Use `LabRole` and keep optional services as stretch goals. |
| The lab budget runs out. | Delete or stop resources after each session and check spending. |
| Servers or Lambda cannot reach MongoDB Atlas. | Check outbound routes and the Atlas access list early. |
| Only one member understands a part. | The backup member repeats the setup with the owner. |
 
## 8. Plan until the next milestone
 
Work starts on Monday 4 January 2027.
 
| Task | Owner | Done when | Due |
|---|---|---|---|
| Set up a budget check, the VPC and subnets | SOK KIMHENG | The network matches the diagram and spending is recorded. | 4 Jan |
| Add the load balancer and both instances | SOK KIMHENG | A test page opens through the load balancer. | 6 Jan |
| Run the API on both instances and connect MongoDB | SAN MEYHIENG | The health check passes on both. | 8 Jan |
| Connect the web sites to the API | PHE RITHIKA | Sign-in works through the load balancer. | 11 Jan |
| Deploy and test the image function | SOENG PRAKBORMEY | An uploaded photo produces both images. | 12 Jan |
| Record test proof, cost and cleanup steps | SAR VICHADA | Screenshots and checklist are in the repository. | 13 Jan |
 