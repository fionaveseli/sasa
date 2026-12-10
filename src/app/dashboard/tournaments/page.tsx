"use client";

import TabsModel from "@/components/tabs-model";
import { TabsType } from "@/types/dto/TabsType";
import University from "@/components/dashboard/university";
import { PageHeader } from "@/components/page-header";

enum Tabs {
  University = "University",
  International = "International",
}

const allowedViews = ["University", "International"];

export default function Home() {
  const tabs: TabsType[] = [
    {
      key: "University",
      value: Tabs.University,
      label: "University",
      component: <University type="university" />,
    },
    {
      key: "International",
      value: Tabs.International,
      label: "International",
      component: <University type="international" />,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tournaments"
        description="Join an open tournament, or follow the ones you're playing in."
      />
      <TabsModel
        tabs={tabs}
        defaultTab={Tabs.University}
        viewPermissions={allowedViews}
      />
    </div>
  );
}
