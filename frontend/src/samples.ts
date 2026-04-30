// Sample input prompts. The DigitalHome short prompt is the same one used in
// requests.http; the Get Real condensed prompt is taken from data/get_real_cleaned.md
// (trimmed so it stays within a comfortable inference budget).

export interface SamplePrompt {
  id: string
  label: string
  description: string
  text: string
}

export const SAMPLES: SamplePrompt[] = [
  {
    id: 'digital-home-short',
    label: 'DigitalHome (concise)',
    description: 'Compact smart-home SRS, ~150 words. Fast inference, good for first runs.',
    text: `# 1. Introduction

This document specifies the requirements for the development of a Smart House called DigitalHome (DH). The system allows residents to manage security, environmental controls, lighting, and small appliances through a web interface.

# 2. Users

General users can monitor and control the home environment. A technician can configure the system, establish user accounts, and start or stop system operation.

# 3. Functional Requirements

The system shall support thermostats, humidistats, contact sensors, alarms, and programmable power switches. Users shall be able to monitor and control temperature, humidity, security, and appliance state from a web-ready device.

# 4. Non-Functional Requirements

The system shall update environmental displays at least every two seconds, support authentication, provide daily backups, and restore data from the most recent backup after failures.

# 5. References

The system shall follow relevant IEEE standards and use Transport Layer Security for secure communications.`,
  },
  {
    id: 'get-real',
    label: 'Get Real website',
    description: 'Real IEEE-830 style SRS for an Oregon high-school CS outreach site.',
    text: `# 1. Introduction

## 1.1 Purpose

The software described in this document is the http://getreal.ous.edu website and associated support pages. The scope is limited to attracting and encouraging Oregon high school students to take coursework leading toward a baccalaureate degree in computer science.

## 1.2 Project Scope

The Get Real website provides a teen-friendly set of web pages with information about careers in computer science. Two viewer groups exist: students interested in CS, and college bound students who might be attracted to a CS career.

# 2. Overall Description

## 2.1 Product Perspective

This product is an update of the existing Get Real website version 1.

## 2.2 User Classes

Users are typical Oregon high school students, grades 9 to 12.

## 2.3 Operating Environment

The site runs as an extension of the OUS site and is hosted on OSU servers.

## 2.4 Constraints

Constraints include space, bandwidth for video streaming, and limited Chancellor's Office resources.

# 3. External Interface Requirements

The site should work and be tested against IE, Firefox and Netscape. There are no special hardware, software, or communications interface requirements.

# 4. Performance and Security

The site should be hosted on a server that provides adequate response time. Copyright and security measures should be the same as the OUS site. Web design conventions should be consistent with the OUS site.`,
  },
]
