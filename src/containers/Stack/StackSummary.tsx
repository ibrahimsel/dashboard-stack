/* eslint-disable react-hooks/exhaustive-deps */
//
//  Copyright (c) 2022 Composiv.ai, Eteration A.S. and others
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
//
import React, { useEffect, useState } from 'react'

import {
  Card,
  CardBody,
  CardTitle,
  DescriptionList,
  DescriptionListGroup,
  DescriptionListTerm,
  DescriptionListDescription,
  Label,
  Spinner
} from '@patternfly/react-core'

import { GetStacksWithIdLike } from '../../api/query/things'
import { detectStackType } from '../../utils/stackUtils'

import { useHistory } from 'react-router-dom'

const STACK_TYPE_COLORS: Record<string, 'blue' | 'green' | 'purple' | 'grey' | 'orange'> = {
  declarative: 'blue',
  native: 'green',
  workspace: 'purple',
  legacy: 'grey',
  script: 'orange',
}

const StackSummary = () => {
  const navigation = useHistory()
  const [typeCounts, setTypeCounts] = useState<Record<string, number>>({})
  const { data, status } = GetStacksWithIdLike({ nameLike: '' })

  useEffect(() => {
    if (data?.data?.items) {
      const counts: Record<string, number> = {}
      for (const stack of data.data.items) {
        const props = stack.features?.stack?.properties || {}
        const stackType = detectStackType(props)
        counts[stackType] = (counts[stackType] || 0) + 1
      }
      setTypeCounts(counts)
    }
  }, [data])

  const totalStacks = data?.data?.items?.length || 0
  const typeEntries = Object.entries(typeCounts).sort(([, a], [, b]) => b - a)

  return (
    <Card
      isSelectableRaised
      className="muto-card-clickable"
      onClick={() => {
        navigation.push({ pathname: '/stack' })
      }}
      component="div"
    >
      <CardTitle className="muto-card-header">
        Stacks {status === 'loading' ? <Spinner isSVG size="sm" aria-label="Getting Stacks" /> : null}
      </CardTitle>
      <CardBody>
        <DescriptionList isHorizontal isCompact>
          <DescriptionListGroup>
            <DescriptionListTerm>Total</DescriptionListTerm>
            <DescriptionListDescription><strong>{totalStacks}</strong></DescriptionListDescription>
          </DescriptionListGroup>
          {typeEntries.map(([type, count]) => (
            <DescriptionListGroup key={type}>
              <DescriptionListTerm>
                <Label color={STACK_TYPE_COLORS[type] || 'grey'}>
                  {type}
                </Label>
              </DescriptionListTerm>
              <DescriptionListDescription>{count}</DescriptionListDescription>
            </DescriptionListGroup>
          ))}
        </DescriptionList>
      </CardBody>
    </Card>
  )
}

export default StackSummary
