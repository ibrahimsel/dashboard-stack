/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-restricted-globals */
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
import React, { useState } from 'react'
import {
  Card,
  CardTitle,
  CardBody,
  DataList,
  DataListItem,
  DataListCell,
  DataListItemRow,
  DataListItemCells,
  DataListToggle,
  DataListContent,
  SearchInput,
  Spinner,
  Label,
  DescriptionList,
  DescriptionListGroup,
  DescriptionListTerm,
  DescriptionListDescription,
  Tabs,
  Tab,
  TabTitleText,
} from '@patternfly/react-core'

import ReactJson from 'react-json-view'
import { GetStacksWithIdLike } from '../../api/query/things'
import { detectStackType, getStackNodes, getStackComposables } from '../../utils/stackUtils'

const STACK_TYPE_COLORS: Record<string, 'blue' | 'green' | 'purple' | 'grey' | 'orange'> = {
  declarative: 'blue',
  native: 'green',
  workspace: 'purple',
  legacy: 'grey',
  script: 'orange',
}

const NodeTable = ({ nodes }: { nodes: any[] }) => {
  if (!nodes || nodes.length === 0) return <em>No nodes defined</em>
  return (
    <table className="muto-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Package</th>
          <th>Executable</th>
          <th>Namespace</th>
        </tr>
      </thead>
      <tbody>
        {nodes.map((node, i) => (
          <tr key={i}>
            <td>{node.name || '-'}</td>
            <td>{node.pkg || node.package || '-'}</td>
            <td>{node.exec || node.executable || '-'}</td>
            <td>{node.namespace || '-'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const ComposableTable = ({ composables }: { composables: any[] }) => {
  if (!composables || composables.length === 0) return <em>No composable containers defined</em>
  return (
    <>
      {composables.map((container, ci) => (
        <div key={ci} style={{ marginBottom: '16px' }}>
          <strong>Container: {container.name || 'unnamed'}</strong>
          <span style={{ marginLeft: '8px', color: '#6a6e73' }}>
            ({container.package || container.pkg || '?'}/{container.executable || container.exec || '?'})
          </span>
          {container.node && container.node.length > 0 ? (
            <table className="muto-table" style={{ marginTop: '4px' }}>
              <thead>
                <tr>
                  <th>Node</th>
                  <th>Package</th>
                  <th>Plugin</th>
                </tr>
              </thead>
              <tbody>
                {container.node.map((n: any, ni: number) => (
                  <tr key={ni}>
                    <td>{n.name || '-'}</td>
                    <td>{n.pkg || '-'}</td>
                    <td>{n.plugin || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <em style={{ marginLeft: '12px' }}>No child nodes</em>}
        </div>
      ))}
    </>
  )
}

const StackDetail = ({ stack }: { stack: any }) => {
  const [activeTab, setActiveTab] = useState(0)
  const props = stack.features?.stack?.properties || {}
  const nodes = getStackNodes(props)
  const composables = getStackComposables(props)

  return (
    <div style={{ padding: '8px 0' }}>
      <DescriptionList isHorizontal isCompact style={{ marginBottom: '12px' }}>
        {props.context && (
          <DescriptionListGroup>
            <DescriptionListTerm>Context</DescriptionListTerm>
            <DescriptionListDescription>{props.context}</DescriptionListDescription>
          </DescriptionListGroup>
        )}
        {props.stackId && (
          <DescriptionListGroup>
            <DescriptionListTerm>Stack ID</DescriptionListTerm>
            <DescriptionListDescription>{props.stackId}</DescriptionListDescription>
          </DescriptionListGroup>
        )}
        {props.metadata?.version && (
          <DescriptionListGroup>
            <DescriptionListTerm>Version</DescriptionListTerm>
            <DescriptionListDescription>{props.metadata.version}</DescriptionListDescription>
          </DescriptionListGroup>
        )}
        {props.metadata?.description && (
          <DescriptionListGroup>
            <DescriptionListTerm>Description</DescriptionListTerm>
            <DescriptionListDescription>{props.metadata.description}</DescriptionListDescription>
          </DescriptionListGroup>
        )}
      </DescriptionList>

      <Tabs activeKey={activeTab} onSelect={(_e, key) => setActiveTab(key as number)}>
        <Tab eventKey={0} title={<TabTitleText>Nodes ({nodes.length})</TabTitleText>}>
          <div style={{ padding: '12px 0' }}>
            <NodeTable nodes={nodes} />
          </div>
        </Tab>
        {composables.length > 0 && (
          <Tab eventKey={1} title={<TabTitleText>Composables ({composables.length})</TabTitleText>}>
            <div style={{ padding: '12px 0' }}>
              <ComposableTable composables={composables} />
            </div>
          </Tab>
        )}
        <Tab eventKey={2} title={<TabTitleText>Raw JSON</TabTitleText>}>
          <div style={{ padding: '12px 0' }}>
            <ReactJson
              src={props}
              name="stack"
              collapsed={1}
              displayDataTypes={false}
              enableClipboard={false}
            />
          </div>
        </Tab>
      </Tabs>
    </div>
  )
}

const StackList = () => {
  const [nameLike, setNameLike] = useState('')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const { data: sdata, isLoading: isStackListLoading } = GetStacksWithIdLike({ nameLike })
  const stacks: any[] = sdata?.data?.items

  const onFilterChange = (value, _event) => {
    setNameLike(value)
  }

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <>
      <Card style={{ margin: '16px', borderRadius: '8px', overflow: 'hidden' }} component="div">
        <CardTitle className="muto-card-header">
          Stacks
        </CardTitle>
        <CardBody>
          <div className="muto-search-bar">
            <SearchInput
              placeholder="Filter by name..."
              value={nameLike}
              onChange={onFilterChange}
              onClear={(evt) => onFilterChange('', evt)}
            />
          </div>
          {isStackListLoading ? (
            <div style={{ padding: '16px', textAlign: 'center' }}>
              <Spinner isSVG size="lg" aria-label="Loading stacks" />
            </div>
          ) : null}

          <DataList aria-label="Stack list with expandable details">
            {stacks?.map((stack) => {
              const props = stack.features?.stack?.properties || {}
              const stackType = detectStackType(props)
              const nodes = getStackNodes(props)
              const composables = getStackComposables(props)
              const nodeCount = nodes.length + composables.reduce(
                (sum: number, c: any) => sum + (c.node?.length || 0), 0
              )
              const isExpanded = !!expanded[stack.thingId]

              return (
                <DataListItem
                  aria-labelledby={`stack-${stack.thingId}`}
                  key={stack.thingId}
                  isExpanded={isExpanded}
                >
                  <DataListItemRow>
                    <DataListToggle
                      onClick={() => toggleExpand(stack.thingId)}
                      isExpanded={isExpanded}
                      id={`toggle-${stack.thingId}`}
                      aria-controls={`content-${stack.thingId}`}
                    />
                    <DataListItemCells
                      dataListCells={[
                        <DataListCell key="id" width={2}>
                          <span id={`stack-${stack.thingId}`} style={{ fontWeight: 600 }}>
                            {stack.thingId}
                          </span>
                        </DataListCell>,
                        <DataListCell key="name" width={2}>
                          {props.name || '-'}
                        </DataListCell>,
                        <DataListCell key="type" width={1}>
                          <Label color={STACK_TYPE_COLORS[stackType] || 'grey'}>
                            {stackType}
                          </Label>
                        </DataListCell>,
                        <DataListCell key="nodes" width={1}>
                          {nodeCount > 0 ? `${nodeCount} node${nodeCount !== 1 ? 's' : ''}` : '-'}
                        </DataListCell>,
                      ]}
                    />
                  </DataListItemRow>
                  <DataListContent
                    aria-label={`Details for ${stack.thingId}`}
                    id={`content-${stack.thingId}`}
                    isHidden={!isExpanded}
                  >
                    <StackDetail stack={stack} />
                  </DataListContent>
                </DataListItem>
              )
            })}
          </DataList>
        </CardBody>
      </Card>
    </>
  )
}

export default StackList
