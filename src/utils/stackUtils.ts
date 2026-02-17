//
//  Copyright (c) 2025 Composiv.ai, Eteration A.S. and others
//
// All rights reserved. This program and the accompanying materials
// are made available under the terms of the Eclipse Public License v2.0
// and Eclipse Distribution License v1.0 which accompany this distribution.
//
// The Eclipse Public License is available at
//    http://www.eclipse.org/legal/epl-v10.html
//    and the Eclipse Distribution License is available at
//    http://www.eclipse.org/org/documents/edl-v10.php.
//
// Contributors:
//    Composiv.ai, Eteration A.S. - initial API and implementation
//

/**
 * Detect the stack type from its Ditto thing properties.
 *
 * Priority:
 * 1. metadata.content_type (explicit, MEP-0001 format)
 * 2. Structural inference from the manifest shape
 */
export function detectStackType(properties: any): string {
  const contentType = properties?.metadata?.content_type
  if (contentType) {
    // Strip "stack/" prefix for display: "stack/declarative" -> "declarative"
    return contentType.replace(/^stack\//, '')
  }

  // Infer from structure (legacy stacks without metadata.content_type)
  if (properties?.on_start || properties?.on_kill) {
    return 'script'
  }
  if (properties?.launch?.file) {
    return 'native'
  }
  if (properties?.launch?.data || properties?.launch?.url) {
    return 'workspace'
  }
  if (properties?.launch?.node || properties?.launch?.composable) {
    return 'declarative'
  }
  if (properties?.node || properties?.composable) {
    return 'legacy'
  }

  return 'unknown'
}

/**
 * Extract the node array from a stack's properties, handling both
 * legacy format (top-level `node[]`) and MEP-0001 format (`launch.node[]`).
 */
export function getStackNodes(properties: any): any[] {
  // MEP-0001 format: nodes under launch.node
  if (properties?.launch?.node) {
    return properties.launch.node
  }
  // Legacy Ditto format: nodes at top level
  if (properties?.node) {
    return properties.node
  }
  return []
}

/**
 * Extract composable containers from a stack's properties, handling both
 * legacy format (top-level `composable[]`) and MEP-0001 format (`launch.composable[]`).
 */
export function getStackComposables(properties: any): any[] {
  if (properties?.launch?.composable) {
    return properties.launch.composable
  }
  if (properties?.composable) {
    return properties.composable
  }
  return []
}
