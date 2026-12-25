---
title: "THOR vs. an AI Operator: Detection Across a NemesIIS Attack Chain"
date: 2026-12-23
summary: "An AI agent used NemesIIS to break into a company network, and its toolkit was exposed in an open directory. We follow the attack step by step and show what THOR detected at each stage."
author: "Gameel Ali"
tags: [thor, nemesiis, ai, open-directory, hunt-io, threat-hunting]
draft: true
---

# THOR vs. an AI Operator: Detection Across a NemesIIS Attack Chain

## Introduction

On December 22, 2026, JPCERT/CC published [an analysis by Shusei Tomonaga](https://blogs.jpcert.or.jp/en/2026/12/ai_using_nemesiis.html) of attacks in which AI agents exploit NemesIIS (CVE-2026-142748), a remote code execution vulnerability in IIS servers with ASP.NET Framework. The report reconstructs an intrusion that took less than five hours, from reconnaissance to the removal of traces. It also lists two attacker IP addresses.

That report was the starting point for our research. We looked up one of the addresses, `103.213.248[.]178`, in Hunt.io, which lists four open directories captured on this server between December 3 and 11: one on port 443, one on port 8899 and two on port 80. We analyzed Hunt.io's copy of the largest one, on port 443. It contained the NemesIIS exploit, post-exploitation tools, scripts and the database in which an AI agent had recorded its work. Several file names match those in the JPCERT/CC timeline. Hunt.io also led us to [four related IP addresses](#finding-related-servers-with-huntio).

According to the agent's records, it broke into a company's web server on December 10, two days after Microsoft released the patch. It gained SYSTEM rights, stole a service account password and reached production database backups.

The directory allowed us to test THOR against the toolkit of a real AI-driven attack. It isn't complete: it holds the attack files up to 17:06 UTC, but not the later scripts from the JPCERT/CC timeline. This article follows the attack through six stages and shows what THOR detected along the way. The attack steps come from the agent's own records and the JPCERT/CC timeline and were not verified on a victim system. Victim details are redacted.

## THOR coverage at a glance

We ran a deep scan with THOR 11. It reported 46 findings from 102 different rules, with detections in all six stages. THOR flagged 25 of the 45 files in the attack kit and 33 files in the directory as a whole. A second scan with signatures from December 10, the day of the attack, already detected 29 of those 33. The other four are side files in the exploit folder, such as the license, which now match on the folder name.

THOR detected the exploit, the shells and the credential theft tools completely. The gap was in the discovery stage, where it flagged only 3 of 15 files. Figure 1 shows the results by stage.

![THOR findings in the open directory, grouped by attack stage](/images/blog/thor-ai-operator-figure-01.png)

*Figure 1. THOR findings by attack stage, from the NemesIIS exploit to data exfiltration*

## The operator and the agent

The operator used DeepSeek Harness (`dsh`), an agent framework, with a penetration testing plugin. JPCERT/CC names a different tool, Strix with DeepSeek V4 Pro. Strix was installed on this server too, but the two Strix runs in our copy date from December 8 and had other targets. The records of this intrusion are in the database of the `dsh` plugin.

That database covers 15 targets between December 8 and 10. Each target has an objective, typically a web shell followed by data export, and an authorization field that is empty in every case. A main agent splits each target into tasks and passes them to sub-agents, which write their results back to the database. Its instructions forbid dictionary attacks and bulk scanning, although JPCERT/CC lists scripts for brute-force attacks on database servers later that day. The agent can switch between a direct connection, residential proxies and Tor when a target blocks it.

The task for the NemesIIS attack shows how the work was divided. The operator supplied the exploit and the agent planned the rest (translated from Chinese, shortened and redacted):

> The user provided a PoC: `/root/poc-nemesiis` (NemesIIS-CVE-2026-142748, IIS + ASP.NET Framework RCE). Purpose of this task: first run `check` against [target]. If it succeeds, use `exec` to establish command execution, then place a stable web shell, then collect whoami, hostname, web root, the list of IIS sites, other virtual hosts on the same machine and connection strings, as a foothold for lateral movement to the main site and its database. Keep the request and response as evidence for every decision.

THOR flagged the agent database and two copies of the skill file that tells the agent how to gain a foothold. The database matched because the agent had stored its exploitation results in it.

## NemesIIS exploit

NemesIIS is an unauthenticated remote code execution vulnerability in IIS servers running ASP.NET Framework. The agent selected an internet-facing web server and ran the exploit's `check` command, which injects a short payload and reads back a token together with the server's own machine name. The server returned its name, which confirmed that code had run as the IIS application pool account. Figure 2 shows the beginning of the script.

![Header of the NemesIIS exploit](/images/blog/thor-ai-operator-figure-02.png)

*Figure 2. Header of the NemesIIS exploit script*

THOR flagged all six files in the exploit folder, four of them only because of the folder name. With the signatures from the day of the attack, the exploit script was already a warning. It matched `SUSP_Exploit_Indicators_Oct25`, a rule for exploit code in general that is more than a year older than NemesIIS. `EXPL_NemesIIS_Marker_Dec26` followed on December 11 and turned the warning into an alert.

The [NemesIIS rules we published on December 9](https://www.nextron-systems.com/2026/12/09/nemesiis-cve-2026-142748-yara-rules-for-thor-and-thor-lite/) did not match this script. Their main purpose is to find traces on the attacked server: exploit requests in log files and injected code in compiled ASP.NET pages. The attacker's directory contains neither.

## Web shell and reverse shell

The exploit runs code only while a request is being processed. For lasting access, the agent wrote a web shell into the website folder. It needed SYSTEM rights for this step, which the next section describes. The shell named in the records, `sh.aspx`, was also exposed in the open directory on port 8899 of the attacker's server. The directory we scanned held a more capable one, `up.aspx` (Figure 3).

![Source code of up.aspx](/images/blog/thor-ai-operator-figure-03.png)

*Figure 3. Source code of the web shell `up.aspx`*

IIS runs the page whenever it is requested, so access survives a reboot and lasts as long as the file is present. The agent sent its commands in POST requests. IIS doesn't log the body of a request, so the log shows requests to an unknown `.aspx` file but not the commands. The directory also held an encoded PowerShell reverse shell set to connect to `103.213.248[.]46:443`; the records do not show that it ran.

THOR detected both files. Two generic web shell rules matched `up.aspx` on its behavior, and the reverse shell was recognized in its encoded form.

## Privilege escalation

The application pool account could not write to the website folder, and the server had no outbound internet access. The agent worked around both: it encoded PrintSpoofer, a public tool from 2020, as base64, sent it through the exploit in parts, and rebuilt it on disk with PowerShell. The account held `SeImpersonatePrivilege`, which PrintSpoofer combines with the print spooler service to obtain SYSTEM rights, after which the agent could write to the website folder and place the web shell.

THOR detected PrintSpoofer in several forms: as an executable, as a renamed copy called `NUL`, inside a gzip file, and as base64 text. Four of the seven base64 parts matched on their own. THOR missed the copies that were compressed first and then encoded as base64. The rule that matched the executable, `HKTL_PrintSpoofer_Jun20_1`, dates from 2020.

The JPCERT/CC timeline describes the gzip file `ps.exe.gz` as PsExec. In our copy, it unpacks to the same PrintSpoofer executable, with an identical SHA-256 hash.

## Credential theft

The agent ran a renamed copy of Mimikatz (Figure 4) to dump the SAM, cached domain logons and LSA secrets, and tried Kerberoasting with Rubeus, which the domain controller refused. It also tried to crack the hash of the local administrator with Hashcat, without success. None of this produced access to another system. The password that did came from the server's own configuration: as SYSTEM, `appcmd.exe` returned the application pool account's password in plain text, because IIS stores it in a reversible form for administrators.

![Batch file that runs Mimikatz](/images/blog/thor-ai-operator-figure-04.png)

*Figure 4. `r2.bat` runs Mimikatz to dump credentials*

THOR detected all five files in this stage. The renamed Mimikatz matched 21 signatures. THOR also identified Rubeus, opened the Mimikatz archive and reported 11 more findings inside. Both batch files that launch Mimikatz were flagged as well, which matters when an attacker deletes the tool but leaves the script behind.

## Discovery and lateral movement

The agent first mapped the systems around the web server. It identified the domain controller and tested whether its account could open administrative shares. `smb.bat` (Figure 5) shows this last step. It records the current user, tries the `C$` share on three servers, lists the shares of one of them and writes all output to a single text file for later collection.

![Batch file that tests administrative shares](/images/blog/thor-ai-operator-figure-05.png)

*Figure 5. `smb.bat` tests administrative shares (addresses redacted)*

According to the records, administrative access was denied, and the SQL servers rejected the account. The service account password opened a different path: a file server with several visible shares. The agent logged in over SMB with `net use` and searched for database dumps, configuration files and source code. It also checked several internal hosts for open PostgreSQL ports.

One share contained production PostgreSQL backups. The agent read the backup logs and manifest, then searched a schema export for roles and passwords. By the end of this stage, it knew which file to take, where it was stored and how large it was.

This is the stage in which THOR missed the most. It flagged 3 of the 15 files: `smb2.bat`, which starts a PowerShell script, `run_pgc.bat`, which runs the search for backups, and `noPac.exe`, a failed download that matched only on its file name. It did not flag `smb.bat` from Figure 5 or nine other batch files. They consist of built-in commands such as `net use`, `dir` and `type`, which administrators use in their own scripts. The remaining two files are `plink.exe`, a legitimate SSH client, and a small text file that marks the target as reachable.

We have written new rules based on these scripts. In a test scan of the same directory, they flagged all ten batch files that THOR had missed.

## Exfiltration

The agent exported two database schema files and began copying a full database backup. It did this through the web shell, in 8 MB parts, so the data left over ordinary web requests to the victim's own website. One script (Figure 6) reads a range of the backup file on the server; a second, on the attacker's side, requests each range and reassembles it. The agent's records end while the copy is still running.

The JPCERT/CC timeline covers the hours that followed. It lists a script for restoring the backup on the attacker's server, large-scale data exfiltration, the extraction of specific database tables and, finally, cleanup scripts. JPCERT/CC notes that it is unclear whether every file was used. Even so, the full database should be considered exposed.

![PowerShell script that reads the backup in parts](/images/blog/thor-ai-operator-figure-06.png)

*Figure 6. `chunk.ps1` reads the backup in parts (path redacted). `dl.sh` sets the part size to 8 MB instead of the default 5 MB*

THOR flagged the download script `dl.sh` under a rule for small scripts that download and decode data. It did not flag `chunk.ps1`.

## Follow-on malware

The agent's instructions also cover what to do after a successful break-in. They tell it to download a Linux or Windows payload from `wiki.awscloud[.]vip`, run it without a visible window and confirm that the new machine has connected to the operator's control server. The Windows payload consists of `agent.exe` and `pcyyb_sdk_dll.dll`, which must be in the same folder. This suggests DLL side-loading, but we could not obtain the files to confirm it. The records for this intrusion do not show that the payloads were used.

## Finding related servers with Hunt.io

The agent framework stores a random installation ID in the file `.dsh/.anonymous-user-id`. The same ID should not appear on unrelated systems, so it can link other servers to this operator.

We relied on [Hunt.io](https://hunt.io) to find them. Its AttackCapture feature collects open directories from the internet and keeps copies of their files, and Code Search looks through the contents of those copies. We searched for the ID:

```
content:"70141a67-3f38-45db-bb70-5983a0ee66ac"
```

On December 25, Hunt.io returned open directories on five IP addresses:

- `103.213.248[.]178`, the server from the JPCERT/CC report
- `103.213.248[.]46`, which is also the reverse shell address
- `103.213.248[.]100`
- `103.213.248[.]154`
- `103.213.248[.]209`

The ID file has the same hash and modification time on all five, and the directories are nearly identical. This suggests one server with several addresses, or copies of the same system.

## Attack timeline

The times are in UTC and come from file timestamps on the attacker's server on December 10, 2026. They show when a file was saved there, not when it was used. The time of `dl.sh` (17:06:21) is the modification date that the server reported to Hunt.io. Entries after 17:06 are based on the JPCERT/CC report.

| Time | Activity | ATT&CK |
|---|---|---|
| 14:53 | NemesIIS exploit downloaded | T1190 |
| 15:14 | Reconnaissance of the target begins | T1595 |
| 15:27 | PrintSpoofer encoded and split into parts | T1027, T1134 |
| 16:04 | Access to the target server confirmed (`probe.txt`) | T1190 |
| 16:05 | Web shell `up.aspx` and Mimikatz prepared | T1505.003, T1003 |
| 16:07 | Access to administrative shares tested | T1021.002 |
| 16:07 to 16:12 | Offline cracking of password hashes with Hashcat | T1110.002 |
| 16:10 | Group Policy files searched for passwords | T1552.006 |
| 16:11 | Rubeus prepared | T1558.003 |
| 17:03 | Database backups located on the file server | T1039 |
| 17:06 | `chunk.ps1` and `dl.sh` created to copy the backup | T1030, T1041 |
| 17:19 | Script for restoring the backup created | - |
| 17:32 to 18:02 | Large-scale data exfiltration | T1041 |
| 19:01 to 19:47 | Scripts for extracting specific database tables created | - |
| 19:52 | Cleanup scripts created | T1070 |

## Key rules by stage

| Stage | Rule | Purpose |
|---|---|---|
| Exploit | `EXPL_NemesIIS_Marker_Dec26` | Traces of NemesIIS exploitation |
| Exploit | `SUSP_Exploit_Indicators_Oct25` | General characteristics of exploit code |
| Web shell | `EXT_WEBSHELL_CSHARP_Generic` | Web shells written in C# |
| Web shell | `EXT_WEBSHELL_ASP_Generic` | ASP web shells that run commands or write files |
| Reverse shell | `MAL_OBFUSC_WIN_PS1_Reverse_Shell_Indicator_Aug25_2` | Obfuscated PowerShell reverse shells |
| Privilege escalation | `HKTL_PrintSpoofer_Jun20_1` | PrintSpoofer and related tools |
| Privilege escalation | `SUSP_MZ_DefaultStub_in_Encoded_Form` | Windows executables stored in encoded form |
| Credential theft | `HKTL_Mimikatz_Sep16` | Mimikatz main program |
| Credential theft | `SUSP_Mimikatz_Commands_Gen1` | Scripts that contain Mimikatz commands |
| Credential theft | `HKTL_Rubeus` | Rubeus |
| Lateral movement | `SUSP_BAT_PS1_Combo_Jan23_2` | Batch files that start PowerShell |
| Exfiltration | `SUSP_Small_Downloader_Script_Aug26_3` | Small scripts that download and decode data |

Rule names describe shared code or strings and do not attribute the attack.

## Conclusion

The agent worked quickly and used a new exploit, but it still depended on PrintSpoofer, Mimikatz and a web shell. THOR recognized these tools after they had been renamed, compressed or encoded, in many cases with rules written years before the attack.

The scan covered the attacker's toolkit. On a compromised server, THOR can also examine processes, event logs and other traces that a collected directory does not contain. For NemesIIS, these include the IIS logs and the compiled ASP.NET pages.

## Indicators

The first two IP addresses were published by JPCERT/CC. The other indicators come from our analysis of the open directory and related Hunt.io data.

### Network

| Indicator | Context |
|---|---|
| `95.214.181[.]14` | Published by JPCERT/CC |
| `103.213.248[.]178` | Published by JPCERT/CC; the host with the open directory |
| `103.213.248[.]46` | Reverse shell address; also found through Hunt.io, same agent installation ID |
| `103.213.248[.]100` | Found through Hunt.io, same agent installation ID |
| `103.213.248[.]154` | Found through Hunt.io, same agent installation ID |
| `103.213.248[.]209` | Found through Hunt.io, same agent installation ID |
| `wiki.awscloud[.]vip` | Payload host named in the agent's skill (domain `awscloud[.]vip` registered on 2026-10-26) |
| `hxxp://wiki.awscloud[.]vip/27d621112225/httpd` | Linux payload |
| `hxxp://wiki.awscloud[.]vip/27d621112225/agent.exe` | Windows payload |
| `hxxp://wiki.awscloud[.]vip/27d621112225/pcyyb_sdk_dll.dll` | DLL required by the Windows payload |

### Files on a compromised server

| Path | Description |
|---|---|
| `C:\Windows\TEMP\ps.b64`, `ps.exe` | PrintSpoofer, encoded and rebuilt |
| `C:\Windows\TEMP\sh.aspx` | Web shell before it was copied to the website folder |
| `C:\ProgramData\mk.exe` | Mimikatz |
| `C:\ProgramData\mk1.txt`, `mk2.txt` | Mimikatz output |
| `C:\ProgramData\smb.txt`, `sv.txt` | Output of the discovery scripts |
| `C:\ProgramData\chunk.ps1`, `c.bin` | Backup reader and its staging file |

### File hashes (SHA-256)

| File | SHA-256 |
|---|---|
| NemesIIS exploit | `db2cbc9d8b81663143a024e53104d859d5dc8e03e7eb0da8f1e45d29cc69f710` |
| `PrintSpoofer64.exe` / `NUL` | `8524fbc0d73e711e69d60c64f1f1b7bef35c986705880643dd4d5e17779e586d` |
| `ps.b64` | `32948679bc3f3697dab3207d8377426c4a48b6cdefbff58a8f46984437523401` |
| `ps.exe.gz` | `1d8788a131f90591fbeb51560043e9356aa9ec709386806985aa4dd03304db4b` |
| `up.aspx` (web shell) | `2c0d855a5ae2b8bbd3d40c82d93edc96df0750e5c8bc4364b4cd9e700aa0f26b` |
| `sh.aspx` (from agent records) | `825d55bdd723937e985d9abbe9b9c74c0e7a969ecd83d40c62ffa58a9184ed08` |
| `m.exe` (Mimikatz) | `61c0810a23580cf492a6ba4f7654566108331e7a4134c968c2d6a05261b2d8a1` |
| `Rubeus.exe` | `1bfbefa4ff4d0df3ee0090b5079cf84ed2e8d5377ba5b7a30afd88367d57b9ff` |
| `rshell.b64` | `f66c111eb7f03284c7b4cb6d3ef4794f2f75f03e2445e88ae2001e6f99d112a0` |
| `r.bat` | `c263ec02424e489dd8b935669123c0a615030581d943be6923f0af85fa95c3d6` |
| `r2.bat` | `ce4dd69ae8c557934b384da71c485d5cca04d899a4f4f6080273aedfa3679dcd` |

## References

- Shusei Tomonaga, [Attacks Using AI Agents to Exploit a .NET Framework Vulnerability (CVE-2026-142748)](https://blogs.jpcert.or.jp/en/2026/12/ai_using_nemesiis.html), JPCERT/CC, December 22, 2026
- [NemesIIS (CVE-2026-142748): YARA Rules for THOR and THOR Lite](https://www.nextron-systems.com/2026/12/09/nemesiis-cve-2026-142748-yara-rules-for-thor-and-thor-lite/), Nextron Systems
- [Beyond Framework Signatures: Understanding AI-Driven Intrusions](https://www.nextron-systems.com/2026/10/29/beyond-framework-signatures-understanding-ai-driven-intrusions/), Nextron Systems
- [NemesIIS: Pre-Authentication Remote Code Execution in Microsoft IIS and ASP.NET Framework](https://www.slcyber.io/research/nemesiis), Searchlight Cyber
- [Critical Vulnerabilities Impacting ASP.NET and .NET Framework Require Immediate Patching](https://www.cisa.gov/news-events/alerts/2026/12/10/critical-vulnerabilities-impacting-aspnet-and-net-framework-require-immediate-patching), CISA
