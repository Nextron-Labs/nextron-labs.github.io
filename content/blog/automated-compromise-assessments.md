---
title: "How automated compromise assessments speed up incident response"
date: 2026-12-22
summary: "How THOR Cloud, Management Center and Analysis Cockpit fit together, and how scanning all systems first helps you find the affected ones faster in an incident."
author: "Florian Roth"
tags: [incident-response, compromise-assessment, thor, thor-cloud, dfir]
titleImage: /images/blog/compromise-assessment-title.jpg
---

In 2012 I walked into a digital forensics lab and found two dozen external hard drives on a table. Each of them held one or more disk images of systems that were possibly compromised. The team could process a few of these images per week.

Every image we finished pointed us to one to four other systems, so on average we requested two new images for each one we completed. The pile grew faster than we could work on it, and the attackers moved faster than we did. I described that situation in [The Bicycle of the Forensic Analyst](https://cyb3rops.medium.com/the-bicycle-of-the-forensic-analyst-6dc83fb6fb34).

What got us out of it was a scanner. We turned what we had learned from the first systems into detection rules and let a tool apply them to the rest. After that, we could scan every image on the desk in a single day and use the reports to decide which ones deserved an analyst's time.

Today nobody has to put the hard drives on a table first. The same kind of scan can run on thousands of live systems at once, and it can run again next week. That is what we call an automated compromise assessment. In this post I'd like to explain which parts you need for it, how they fit together, and where they save time in an incident.

## Which systems are affected?

Most incidents start with one alert on one system. Your EDR reports a suspicious process on a server, somebody confirms that it's bad, and then the difficult question comes up: where else have they been?

The classic approach is to pick the systems that look most likely, acquire images or triage packages, and put them in a queue. An analyst works through the queue, finds references to other systems, and the queue gets longer. Much of the time in that process isn't spent on analysis. It's spent on choosing systems, waiting for data and examining machines that turn out to be clean.

A compromise assessment reverses the order. You scan broadly first and then analyze in depth where the results tell you to.

![One by one, each examined image leads to two more in the queue. With a scan first, all systems are checked in one pass and the findings show where to start.](/images/blog/compromise-assessment-scan-first.png)

The scanner in our case is THOR. It doesn't watch a system the way an EDR does. It examines what is there at the time of the scan: files, running processes, services, scheduled tasks, the registry, event logs and caches such as ShimCache and AmCache. It applies more than 30,000 YARA rules, more than 4,000 Sigma rules, and thousands of IOCs to them. Typical findings look like this:

- a web shell in the upload folder of a web application
- a copy of PsExec that somebody renamed to `svchost.exe`
- a ShimCache entry for a credential dumper that was deleted months ago
- an obfuscated PowerShell script in a directory that should only contain log files

None of these requires that something happens during the scan. It also doesn't matter whether the attackers were active before the EDR was installed, as long as they left traces.

## Two ways to run THOR on many systems

THOR is a portable scanner, and you can roll it out with your own scripts. In an incident, however, you don't want to spend the first day on scripts, license files and log collection. We offer two platforms that take care of this.

**THOR Cloud** needs no server and no agent. You create an account, set up a scan campaign and run a small launcher on the endpoints, by hand, with your software distribution or through the live response function of your EDR.

The launcher downloads the scanner, runs the scan and removes itself and the scanner when it's done. That works for a single laptop and for thousands of endpoints, as long as you have a way to distribute the launcher.

**Management Center** is an appliance in your own network. A lightweight agent for Windows, Linux, macOS and AIX stays on the endpoints, and THOR runs on demand or on a schedule. A single instance controls up to 25,000 endpoints. You also get the response functions that you need after a finding: a remote console, file and memory collection, and playbooks, for example to isolate a system.

| | THOR Cloud | Management Center |
| --- | --- | --- |
| Needed before the first scan | An account and a way to start the launcher | The appliance and agents on the endpoints |
| Where it's operated | Hosted by us | On-premises, under your control |
| Repeated scans | Scheduled rescans per campaign | Scheduled group scans |
| Your own indicators | Custom IOCs and rules | Custom IOCs and YARA rules, MISP integration |
| Where results go | Report view in the web interface, or directly from the endpoint to your SIEM with forwarding profiles (Enterprise) | Analysis Cockpit or your SIEM, forwarded automatically |
| After a finding | Webhooks and an API to trigger the next step | Remote console, evidence collection and response playbooks |
| Good fit | An incident that started this morning, external sites, service providers | Large or restricted networks, continuous assessments |

My advice is simple. If you have an incident today and nothing is in place, use THOR Cloud. If you want to assess your whole network regularly and keep everything on-premises, use Management Center.

Some systems will not fit either of them. For ESXi hosts and Citrix appliances, there are [THOR Thunderstorm](https://www.nextron-systems.com/thor-thunderstorm/) collectors that send files to a scan service. Disk images and backups can be mounted and scanned on a workstation with a Forensic Lab license.

## The first scan is work, the second one much less

People who run THOR on a large network for the first time are often surprised by the number of findings. THOR is meant to be sensitive. It doesn't block or delete anything, so it can afford to report things that are merely suspicious. In a grown environment, that includes admin tools, old scripts and strange but legitimate software.

With a handful of systems, you can review that in the THOR Cloud reports. You filter the events, open the ones with the highest scores, and add known noise to a false positive filter set so that it's suppressed in future scans.

With hundreds or thousands of systems, you need something else, and that's what **Analysis Cockpit** is for. It collects the results of all scans and lets you group similar findings into cases.

Let's say the same backup script triggers a rule on 800 servers. That's one case, not 800 findings. You assess it once, mark it as a legitimate anomaly, and it becomes part of your baseline. When the next scan reports the script again, it goes to the existing case and no analyst has to look at it.

What's left is the part that you want to see: findings that are new, and findings that only exist on one or two systems. An odd service that exists on every server is probably part of somebody's software package. The same kind of service on just two servers is where I'd start.

That's why the effort drops so much after the first round. The first assessment gives you a baseline, and every following one shows you what changed.

![In the first scan everything has to be reviewed. In later scans most findings are known and part of the baseline, so only a small new part is left.](/images/blog/compromise-assessment-baseline.png)

Management Center forwards its scan results to Analysis Cockpit automatically. It isn't a requirement, though. The Cockpit also accepts logs from portable THOR scans, and since version 4.3 it [integrates with THOR Cloud](https://www.nextron-systems.com/2025/08/15/announcing-the-launch-of-analysis-cockpit-v4-3/).

## What this looks like in an incident

Let's go back to the alert on that one server.

1. **Scan the system that raised the alert.** An analyst, or your SOAR platform via the API, starts a THOR scan. The EDR showed you one process. The scan may show you the web shell that it came from and the archive with the dumped credentials next to it.
2. **Turn the findings into IOCs.** In most cases, file names and hashes are enough. If you know the C2 addresses, add them too. You enter all of them as custom IOCs, and that's all the preparation the next scan needs. You don't have to write any detection rules.
3. **Scan the other systems with these IOCs and the full rule set.** The IOCs find the systems where the attackers did the same thing again. THOR's own rules find the systems where they did something different.
4. **Review the results by rarity and score.** Group what belongs together, set aside what is known, and look at the rest. You now have a list of affected systems that is based on evidence.
5. **Take a closer look at the systems that matter.** Often the findings already tell you what happened. If you need more from a system, for example from the first one that was compromised, you can collect files and memory through the Management Center agent. Playbooks for this are built in. You can also create your own playbook, which runs your forensic tools on the endpoint and brings back the output.
6. **Repeat.** What you find there gives you new IOCs, and you scan again.

Step 6 matters most. In 2012 we usually needed two to three rounds until we had found all the evidence and knew the extent of the incident. You should still plan for more than one round today. But a round used to mean requesting, shipping and processing disk images, and now it means adding a few IOCs and starting the scan again.

![THOR Cloud or Management Center starts THOR on the systems, Analysis Cockpit groups the findings, the analyst decides, and new IOCs go into the next scan.](/images/blog/compromise-assessment-overview.png)

## What gets faster, and what doesn't

A full THOR scan isn't quick. On a busy server with a lot of data it can take several hours. But the scans run in parallel, so you can start them in the evening and have results from hundreds of systems the next morning. No team of analysts can do that by hand.

On production systems, stability is more important than speed. THOR pauses when it reaches the configured CPU limit, and it stops when the system runs low on memory. A scan can therefore take longer or remain incomplete, so check its status before you rely on the result.

You save time when you determine the scope, when you decide which systems to look at first, and whenever new IOCs come in and you have to check everything again.

You don't save the analysis itself. A score tells you what to look at first. It doesn't tell you whether your administrators use that remote access tool on purpose. A scan without findings also doesn't prove that a system is clean. It means that THOR didn't find traces in the places that it checked. Somebody still has to understand how the attackers got in and what they wanted.

I've always seen this as a division of labor. The scanner checks a million objects without getting tired and notices that a file name is one character off. The analyst sees that an ASPX file has no business in that folder and asks who put it there.

## Do it before you need it

Everything above also works when you start on the first day of an incident. It works much better if you've scanned before. The rollout is done, the exclusions are tested, and the backup script on the 800 servers has been explained long ago. When something new shows up, it stands out.

A team at Locked Shields 2026, the NATO cyber defense exercise, did exactly this. They scanned copies of all systems before the exercise and scanned the systems again once these had been compromised. The difference between the two [gave them a fast view of what had changed](https://www.nextron-systems.com/2026/09/30/thor-at-locked-shields-2026-how-teams-used-it-and-what-they-told-us/) on most systems before the live phase had even started.

Repeated scans have another advantage: the rules change. A scan next month uses detections that don't exist today. They can reveal an old compromise that an earlier scan didn't report, provided that the traces are still there.

You don't have to begin with the whole network. Take your domain controllers, the systems that are reachable from the internet and the servers that your administrators use as jump hosts. Scan them, work through the findings once and set a schedule.

## Where to start

If you just want to see what a scan looks like, register for the free [THOR Cloud Lite](https://www.nextron-systems.com/thor-cloud/). It uses our open source rule set and includes 30 scans per month for non-commercial use. For the full rule set, or for a test of [Management Center](https://www.nextron-systems.com/management-center/) and [Analysis Cockpit](https://www.nextron-systems.com/analysis-cockpit/) in your own network, [contact us](https://www.nextron-systems.com/get-started/) and we'll set up a proof of value with you.

If you don't have the analysts to review the findings, you can also get all of this as a managed service. [BETTA Security](https://www.nextron-systems.com/2025/10/08/nextron-systems-and-betta-security-join-forces-to-strengthen-organizations-resilience-against-cyberattacks/), which is part of the Nextron group, runs the scans, maintains the baseline and hands the relevant findings over to your team.

The next step is already visible. With the [THOR v11 Tech Preview](https://www.nextron-systems.com/2026/12/14/thor-v11-reengineering-a-threat-hunting-scanner/), the scanner can also record what it examined and didn't report, so that analysts and AI workers can reconstruct what happened around a finding. I'll cover that in a separate post.

Back in that lab, we had good analysts and no bicycle. If your team still examines one system after another by hand, get them one before the next incident.
